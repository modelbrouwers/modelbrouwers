import {useState} from 'react';
import {defineMessage, useIntl} from 'react-intl';
import Select from 'react-select';
import {useAsync} from 'react-use';

import {listBrands} from '@/data/kits/brand';
import type {ListBrandData} from '@/data/kits/brand';
import {listScales} from '@/data/kits/scale';
import type {ScaleData} from '@/data/kits/scale';

const NAME_FIELD_LABEL = defineMessage({
  description: 'Kit search form: name field label',
  defaultMessage: 'filter by name',
});

interface BrandChangeData {
  name: 'brand';
  value: ListBrandData | null;
}

interface ScaleChangeData {
  name: 'scale';
  value: ScaleData | null;
}

interface NameChangeData {
  name: 'name';
  value: string;
}

export type FilterFormFieldChangeData = BrandChangeData | ScaleChangeData | NameChangeData;

interface FilterFormProps {
  labelId: string;
  className?: string;
  onChange: (change: FilterFormFieldChangeData) => void;
}

const FilterForm: React.FC<FilterFormProps> = ({labelId, className, onChange}) => {
  const intl = useIntl();
  // pre-load the brands and scales to filter kits on
  const {
    loading,
    value: {brands = [], scales = []} = {},
    error,
  } = useAsync(async () => {
    const [brands, scales] = await Promise.all([listBrands(), listScales()] as const);
    return {brands, scales};
  }, []);
  const [query, setQuery] = useState('');

  // throw to nearest error boundary
  if (error) throw error;

  return (
    <fieldset className={`kit-filter-form ${className}`} aria-labelledby={labelId}>
      <Select<ListBrandData>
        name="brand"
        isLoading={loading}
        options={brands}
        getOptionValue={brand => brand.id.toString()}
        getOptionLabel={brand => brand.name}
        isClearable
        isSearchable
        onChange={selectedOption => onChange({name: 'brand', value: selectedOption ?? null})}
      />

      <Select<ScaleData>
        name="scale"
        isLoading={loading}
        options={scales}
        getOptionValue={scale => scale.id.toString()}
        getOptionLabel={scale => scale.__str__}
        isClearable
        isSearchable
        onChange={selectedOption => onChange({name: 'scale', value: selectedOption ?? null})}
      />

      <input
        name="name"
        type="text"
        className="form-control"
        value={query}
        onChange={event => {
          const newQuery = event.target.value;
          setQuery(newQuery);
          onChange({name: 'name', value: newQuery});
        }}
        aria-label={intl.formatMessage(NAME_FIELD_LABEL)}
        placeholder={intl.formatMessage(NAME_FIELD_LABEL)}
      />
    </fieldset>
  );
};

export default FilterForm;
