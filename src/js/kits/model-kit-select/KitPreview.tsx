import {useState} from 'react';

import type {ModelKitData} from '@/data/kits/modelkit';

const DEFAULT_THUMB = '/static/images/thumb.png';

interface KitPreviewProps {
  kit: ModelKitData;
  htmlName: string;
  inputType: 'checkbox' | 'radio';
  selected: boolean;
  onToggle: (kit: ModelKitData, checked: boolean) => void;
}

const KitPreview: React.FC<KitPreviewProps> = ({htmlName, inputType, kit, selected, onToggle}) => {
  const thumb = kit.box_image ? kit.box_image.small : undefined;
  const [thumbImg, setThumbImg] = useState(thumb || DEFAULT_THUMB);
  const [errored, setErrored] = useState(false);

  const onThumbError = () => {
    if (errored) return;
    setThumbImg(DEFAULT_THUMB);
    setErrored(true);
  };

  return (
    <div className="col-xs-12 col-sm-4 col-md-3 col-xl-2 preview">
      <input
        type={inputType}
        name={htmlName}
        defaultChecked={selected}
        id={`__modelkit_${kit.id}`}
        value={kit.id}
        onChange={event => {
          const {checked} = event.target;
          onToggle(kit, checked);
        }}
      />
      <label htmlFor={`__modelkit_${kit.id}`} title={kit.name} className="thumbnail">
        <img src={thumbImg} className="img-responsive" onError={onThumbError} alt="boxart" />
        <span className="h5">
          <strong>
            {kit.name}
            {kit.kit_number ? <small>{kit.kit_number}</small> : null}
          </strong>
        </span>
      </label>
      <i className="fa fa-check fa-3x" />
    </div>
  );
};

export interface KitPreviewsProps {
  kits: ModelKitData[];
  htmlName: string;
  inputType: 'checkbox' | 'radio';
  selected: number[];
  onToggle: (kit: ModelKitData, checked: boolean) => void;
}

const KitPreviews: React.FC<KitPreviewsProps> = ({
  htmlName,
  inputType,
  selected,
  kits = [],
  onToggle,
}) => {
  return (
    <>
      {kits.map(kit => (
        <KitPreview
          key={kit.id}
          htmlName={htmlName}
          inputType={inputType}
          kit={kit}
          selected={selected.includes(kit.id)}
          onToggle={onToggle}
        />
      ))}
    </>
  );
};

export default KitPreviews;
