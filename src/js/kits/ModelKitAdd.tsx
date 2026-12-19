import {createModelKit} from '@/data/kits/modelkit';
import type {CreateKitData, CreateKitResponseData} from '@/data/kits/modelkit';

import AddKitForm from './AddKitForm';
import type {FormValues as AddKitFormValues} from './AddKitForm';

export interface ModelKitAddProps {
  formId: string;
  onKitAdded: (kit: CreateKitResponseData) => void;
  initialValues?: AddKitFormValues;
}

const ModelKitAdd: React.FC<ModelKitAddProps> = ({formId, initialValues, onKitAdded}) => {
  const onSubmit = async (values: AddKitFormValues) => {
    const {brand, scale, name, kit_number = '', boxartUUID, difficulty} = values;
    // TODO: set form errors
    if (!brand || !scale || !name) {
      console.error('Invalid form data submitted');
      return;
    }

    const submitData: CreateKitData = {
      brand: brand.id,
      scale: scale.id,
      name,
      kit_number,
      difficulty: difficulty || 30,
      box_image_uuid: boxartUUID,
    };

    // submit to backend - TODO: handle validation errors
    const kit = await createModelKit(submitData);
    kit.brand = {...brand, logo: {small: ''}};
    kit.scale = scale;
    onKitAdded(kit);
  };

  return <AddKitForm formId={formId} onSubmit={onSubmit} initialValues={initialValues} />;
};

export default ModelKitAdd;
export {ModelKitAdd};
