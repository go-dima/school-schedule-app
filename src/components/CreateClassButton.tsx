import React from "react";
import { Button } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useTranslation } from "react-i18next";
import "./CreateClassButton.css";

interface CreateClassButtonProps {
  onCreateClass: (timeSlotId: string, dayOfWeek: number) => void;
  timeSlotId: string;
  dayOfWeek: number;
  variant?: "full" | "simple";
  style?: React.CSSProperties;
}

const CreateClassButton: React.FC<CreateClassButtonProps> = ({
  onCreateClass,
  timeSlotId,
  dayOfWeek,
  style,
}) => {
  const { t } = useTranslation();
  const handleClick = () => {
    onCreateClass(timeSlotId, dayOfWeek);
  };
  return (
    <div className="create-class-section">
      <Button
        block
        type="dashed"
        icon={<PlusOutlined />}
        onClick={handleClick}
        style={{ height: "auto", padding: "12px 0", ...style }}>
        <div>
          <div className="create-class-title">
            {t("schedule.page.createNewClassModal")}
          </div>
          <div className="create-class-hint text-small text-secondary">
            {t("schedule.page.createClassHint")}
          </div>
        </div>
      </Button>
    </div>
  );
};

export default CreateClassButton;
