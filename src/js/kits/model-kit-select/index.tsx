import {createRoot} from 'react-dom/client';
import {IntlProvider} from 'react-intl';

import {getIntlProviderProps} from '@/i18n.js';

import {ModelKitSelect} from './ModelKitSelect';

const init = async () => {
  const modalNode = document.getElementById('add-kit-modal');
  if (!modalNode) return;

  // mount the detected components, based on class name
  const nodes = document.querySelectorAll<HTMLDivElement>('.model-kit-select');
  if (!nodes.length) return;

  const intlProviderProps = await getIntlProviderProps();
  for (const node of nodes) {
    const {label, allowMultiple: _allowMultiple, htmlname, selected: _selected} = node.dataset;
    if (label === undefined || htmlname === undefined || _selected === undefined) continue;

    // cast string to actual boolean
    const allowMultiple = _allowMultiple === 'true';
    const initialSelectedIDs = _selected ? _selected.split(',').map(id => parseInt(id, 10)) : [];

    // mount component in the DOM node
    createRoot(node).render(
      <IntlProvider {...intlProviderProps}>
        <ModelKitSelect
          modalNode={modalNode}
          label={label}
          allowMultiple={allowMultiple}
          htmlName={htmlname}
          initialSelectedIDs={initialSelectedIDs}
        />
      </IntlProvider>,
    );
  }
};

init();

export {init};
