import { Space, type ModalFuncProps } from "antd";

// Footer for Modal.confirm (and Modal footer props): the shared .form-footer
// group with OK rightmost and cancel to its left.
export const okFirstFooter: ModalFuncProps["footer"] = (
  _,
  { OkBtn, CancelBtn }
) => (
  <Space className="form-footer">
    <OkBtn />
    <CancelBtn />
  </Space>
);
