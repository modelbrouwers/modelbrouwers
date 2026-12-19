import {useField} from 'formik';
import Dropzone from 'react-dropzone-uploader';
import type {IDropzoneProps, IInputProps} from 'react-dropzone-uploader';

import {csrfToken} from '@/csrf.js';

const ENDPOINT = '/api/v1/kits/boxart/';
const MAX_SIZE = 1024 * 1024 * 10; // 10 MB

const DropzoneInput = (props: IInputProps): React.ReactNode => {
  const {
    className,
    labelClassName,
    labelWithFilesClassName,
    style,
    labelStyle,
    labelWithFilesStyle,
    getFilesFromEvent,
    accept,
    multiple,
    disabled,
    onFiles,
    files,
  } = props;

  if (files.length > 0) {
    return null;
  }

  return (
    <div className="dzu-dropzone-wrapper">
      <label
        className={files.length > 0 ? labelWithFilesClassName : labelClassName}
        style={files.length > 0 ? labelWithFilesStyle : labelStyle}
      >
        <div className="btn button--blue">
          <i className="fa fa-upload" /> Upload a file
        </div>
        <input
          className={className}
          style={style}
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          onChange={async e => {
            const target = e.target;
            const chosenFiles = await getFilesFromEvent(e);
            onFiles(chosenFiles);
            // @ts-expect-error
            target.value = null;
          }}
        />
      </label>
    </div>
  );
};

const BoxartUpload = () => {
  const [, , {setValue}] = useField<string | null>('boxartUUID');

  const getUploadParams: IDropzoneProps['getUploadParams'] = ({file}) => {
    const body = new FormData();
    body.append('image', file);
    return {
      url: ENDPOINT,
      headers: {
        'X-CSRFToken': csrfToken!,
        Accept: 'application/json',
      },
      body,
    };
  };

  const handleChangeStatus: IDropzoneProps['onChangeStatus'] = ({xhr}, status) => {
    if (status === 'done') {
      const response = JSON.parse(xhr!.response);
      setValue(response.uuid);
    }
  };

  return (
    <Dropzone
      getUploadParams={getUploadParams}
      onChangeStatus={handleChangeStatus}
      accept="image/*"
      multiple={false}
      maxSizeBytes={MAX_SIZE}
      autoUpload
      canCancel={false}
      canRestart={false}
      canRemove={false}
      inputWithFilesContent={null}
      submitButtonDisabled
      InputComponent={DropzoneInput}
    />
  );
};

export default BoxartUpload;
