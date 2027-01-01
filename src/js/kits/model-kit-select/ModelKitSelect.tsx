import {useId} from 'react';
import {createPortal} from 'react-dom';
import {FormattedMessage} from 'react-intl';
import {useAsync, useAsyncFn, useDebounce} from 'react-use';
import {ImmerReducer, useImmerReducer} from 'use-immer';

import Loader from '@/components/Loader';
import type {ListBrandData} from '@/data/kits/brand';
import {getModelKit, listModelKits} from '@/data/kits/modelkit';
import type {ListQueryParameters, ModelKitData} from '@/data/kits/modelkit';
import type {ScaleData} from '@/data/kits/scale';
import AddKitModal from '@/kits/AddKitModal';
import ModelKitAdd from '@/kits/ModelKitAdd';

import FilterForm from './FilterForm';
import type {FilterFormFieldChangeData} from './FilterForm';
import KitPreviews from './KitPreview';

const FORM_ID = 'add-kit-form';

interface ModelKitSelectState {
  searchParams: {
    brand: ListBrandData | null; // brand
    scale: ScaleData | null; // scale
    name: string; // model name
  };
  page: number;
  hasNext: boolean;
  searchResults: ModelKitData[];
  selectedIDs: number[];
  modalOpen: boolean;
}

type Action =
  | {
      type: 'FILTER_FORM_FIELD_CHANGED';
      payload: FilterFormFieldChangeData;
    }
  | {
      type: 'ADD_SEARCH_RESULTS';
      payload: Awaited<ReturnType<typeof listModelKits>>;
    }
  | {
      type: 'TOGGLE_KIT';
      payload: {
        allowMultiple: boolean;
        kit: ModelKitData;
        checked: boolean;
      };
    }
  | {
      type: 'TOGGLE_ADD_KIT_MODAL';
      payload: boolean;
    }
  | {
      type: 'KIT_CREATED';
      payload: {
        allowMultiple: boolean;
        kit: ModelKitData;
      };
    }
  | {
      type: 'LOAD_NEXT_PAGE';
    };

const INITIAL_STATE: ModelKitSelectState = {
  searchParams: {
    brand: null,
    scale: null,
    name: '',
  },
  page: 1,
  hasNext: false,
  searchResults: [],
  selectedIDs: [],
  modalOpen: false,
};

const buildInitialState = (initialSelectedIDs: number[]): ModelKitSelectState => {
  return {...INITIAL_STATE, selectedIDs: initialSelectedIDs};
};

/**
 * Look up the kits in the API specified by the IDs.
 */
const useRetrieveSelectedKits = (kitIDs: number[]) => {
  return useAsync(async () => {
    const promises = kitIDs.map(getModelKit);
    return await Promise.all(promises);
  }, kitIDs);
};

const hasEmptySearchParams = (params: ModelKitSelectState['searchParams']): boolean => {
  const {brand, scale, name} = params;
  return brand == null && scale == null && !name;
};

const reducer: ImmerReducer<ModelKitSelectState, Action> = (draft, action) => {
  switch (action.type) {
    case 'FILTER_FORM_FIELD_CHANGED': {
      const fieldName = action.payload.name;
      switch (fieldName) {
        case 'brand': {
          const isChange = draft.searchParams.brand !== null;
          draft.searchParams.brand = action.payload.value;
          if (isChange) {
            draft.page = 1;
            draft.searchResults = [];
          }
          break;
        }
        case 'scale': {
          const isChange = draft.searchParams.scale !== null;
          draft.searchParams.scale = action.payload.value;
          if (isChange) {
            draft.page = 1;
            draft.searchResults = [];
          }
          break;
        }
        case 'name': {
          draft.searchParams.name = action.payload.value;
          break;
        }
        default: {
          const exhaustiveCheck: never = fieldName;
          throw new Error(`Unhandled field: ${exhaustiveCheck}`);
        }
      }
      break;
    }

    case 'LOAD_NEXT_PAGE': {
      if (draft.hasNext) {
        draft.page += 1;
      }
      break;
    }

    case 'ADD_SEARCH_RESULTS': {
      const {results, next: nextUrl} = action.payload;
      if (draft.page === 1) {
        draft.searchResults = [];
      }
      draft.searchResults.push(...results);
      draft.hasNext = nextUrl !== null;
      break;
    }

    case 'TOGGLE_KIT': {
      // remove kits that get unselected, add kits that get selected
      const {kit, checked, allowMultiple} = action.payload;

      if (!allowMultiple) {
        draft.selectedIDs = checked ? [kit.id] : [];
      } else {
        const isPresent = draft.selectedIDs.includes(kit.id);
        if (!isPresent && checked) {
          draft.selectedIDs.push(kit.id);
        } else if (isPresent && !checked) {
          draft.selectedIDs = draft.selectedIDs.filter(id => id !== kit.id);
        }
      }
      break;
    }

    case 'TOGGLE_ADD_KIT_MODAL': {
      draft.modalOpen = action.payload;
      break;
    }

    case 'KIT_CREATED': {
      const {kit, allowMultiple} = action.payload;
      draft.searchResults.unshift(kit);
      if (allowMultiple) {
        draft.selectedIDs.push(kit.id);
      } else {
        draft.selectedIDs = [kit.id];
      }
      draft.modalOpen = false;
      break;
    }

    default: {
      const exhaustiveCheck: never = action;
      throw new Error(`Unhandled action: ${exhaustiveCheck}`);
    }

    //   case 'INCREMENT_PAGE': {
    //     draft.page++;
    //     break;
    //   }
  }
};

export interface ModelKitSelectProps {
  htmlName: string;
  label: React.ReactNode;
  initialSelectedIDs: number[];
  allowMultiple?: boolean;
  modalNode?: HTMLElement;
}

/**
 * Component to search kits in the database and select them, for relational fields.
 *
 * @note This component is intended to be submitted to server-side rendered pages.
 *       Selected kits must be in the DOM with their `input` element that marks them
 *       as selected.
 */
const ModelKitSelect: React.FC<ModelKitSelectProps> = ({
  modalNode,
  label,
  htmlName,
  allowMultiple = false,
  initialSelectedIDs,
}) => {
  const fieldsetLabelId = useId();
  const [{searchParams, page, hasNext, searchResults, selectedIDs, modalOpen}, dispatch] =
    useImmerReducer<ModelKitSelectState, Action, number[]>(
      reducer,
      initialSelectedIDs,
      buildInitialState,
    );

  // retrieve the selected kits, in case we're in edit mode
  const {
    loading: initialSelectedKitsLoading,
    error: initialSelectedKitsError,
    value: initialSelectedKits = [],
  } = useRetrieveSelectedKits(initialSelectedIDs);

  // process the filter form search parameters and do a search when search parameters
  // change...
  const [searchResultsState, doSearch] = useAsyncFn<
    () => ReturnType<typeof listModelKits>
  >(async () => {
    if (hasEmptySearchParams(searchParams))
      return {
        count: 0,
        paginate_by: 1,
        previous: null,
        next: null,
        results: [],
      };
    const query: ListQueryParameters = {page};
    const {brand, scale, name} = searchParams;
    if (brand) query.brand = brand.id;
    if (scale) query.scale = scale.id;
    if (name) query.name = name;
    return await listModelKits(query);
  }, [searchParams, page]);

  // ... but debounce this for quick typing changes
  const [isReady] = useDebounce(
    async () => {
      const listResponseData = await doSearch();
      dispatch({type: 'ADD_SEARCH_RESULTS', payload: listResponseData});
    },
    300,
    [doSearch],
  );

  // throw to error boundary
  if (initialSelectedKitsError) throw initialSelectedKitsError;
  if (searchResultsState.error) throw searchResultsState.error;

  // consider loading state when network IO is happening or the search query is pending
  const isLoading = initialSelectedKitsLoading || searchResultsState.loading || isReady() === false;

  const initialSelectedStillSelected = initialSelectedKits.filter(kit =>
    selectedIDs.includes(kit.id),
  );
  const initialSelectedStillSelectedIds = initialSelectedStillSelected.map(kit => kit.id);
  const searchResultsToRender = searchResults.filter(
    kit => !initialSelectedStillSelectedIds.includes(kit.id),
  );
  const allKits = initialSelectedStillSelected.concat(searchResultsToRender);

  const addKitModal = (
    <AddKitModal
      isOpen={modalOpen}
      onRequestClose={() => dispatch({type: 'TOGGLE_ADD_KIT_MODAL', payload: false})}
      formId={FORM_ID}
    >
      <ModelKitAdd
        key={JSON.stringify(searchParams)}
        formId={FORM_ID}
        initialValues={{
          brand: searchParams.brand,
          scale: searchParams.scale,
          name: searchParams.name,
          kit_number: '',
          difficulty: '30',
          boxartUUID: null,
        }}
        onKitAdded={kit => dispatch({type: 'KIT_CREATED', payload: {kit, allowMultiple}})}
      />
    </AddKitModal>
  );

  // TODO: display help text & validation errors
  return (
    <div className="kit-select">
      <span id={fieldsetLabelId} className="kit-select__label">
        {label}
      </span>

      <FilterForm
        labelId={fieldsetLabelId}
        className="kit-select__filter-form"
        onChange={(change: FilterFormFieldChangeData) =>
          dispatch({type: 'FILTER_FORM_FIELD_CHANGED', payload: change})
        }
      />

      <div className="kit-select__previews">
        {page === 1 && isLoading && <Loader center />}

        <KitPreviews
          kits={allKits}
          htmlName={htmlName}
          inputType={allowMultiple ? 'checkbox' : 'radio'}
          selected={selectedIDs}
          onToggle={(kit, checked) =>
            dispatch({
              type: 'TOGGLE_KIT',
              payload: {kit, checked, allowMultiple},
            })
          }
        >
          {page > 1 && isLoading ? (
            <Loader center />
          ) : (
            hasNext && (
              <button
                className="btn bg-main-blue kit-select__load-more"
                type="button"
                onClick={event => {
                  event.preventDefault();
                  dispatch({type: 'LOAD_NEXT_PAGE'});
                }}
              >
                <FormattedMessage
                  description="Model kit select: load more search result pages"
                  defaultMessage="Load more"
                />
              </button>
            )
          )}
        </KitPreviews>

        {!isLoading && !hasEmptySearchParams(searchParams) && searchResults.length === 0 && (
          <a
            className="kit-select__add-kit"
            href="#"
            onClick={event => {
              event.preventDefault();
              dispatch({type: 'TOGGLE_ADD_KIT_MODAL', payload: true});
            }}
          >
            <h3>
              <FormattedMessage
                description="Model kit select: link to add new kit"
                defaultMessage="&hellip; or add a new kit"
              />
            </h3>
            <i className="fa fa-plus fa-5x" />
          </a>
        )}
      </div>
      {modalNode ? createPortal(addKitModal, modalNode) : addKitModal}
    </div>
  );
};

export default ModelKitSelect;
export {ModelKitSelect};
