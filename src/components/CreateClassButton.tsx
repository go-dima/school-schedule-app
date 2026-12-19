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
  /** Added to the button's own class. */
  className?: string;
}

const CreateClassButton: React.FC<CreateClassButtonProps> = ({
  onCreateClass,
  timeSlotId,
  dayOfWeek,
  className,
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
        className={
          className ? `create-class-button ${className}` : "create-class-button"
        }>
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
