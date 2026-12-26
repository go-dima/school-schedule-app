import React from "react";
import type { StaffMember } from "@/types";
import { staffKeyToParam } from "../utils/staffKey";
import { TextSearch } from "@/primitives";
import type { TextSearchPresentation } from "@/primitives";
import "./StaffPicker.css";

interface StaffPickerProps {
  members: StaffMember[];
  loading?: boolean;
  /** staffKeyToParam(member.key): a user id or a name. */
  value?: string;
  onChange: (param: string | undefined) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  /** From the page's capabilities; defaults to the dropdown. */
  picker?: TextSearchPresentation;
}

/** Schedule page Staff View: pick one staff member to show their week. */
export const StaffPicker: React.FC<StaffPickerProps> = ({
  members,
  loading,
  value,
  onChange,
  disabled,
  placeholder,
  className,
  picker,
}) => (
  <TextSearch<StaffMember>
    mode="pick"
    presentation={picker}
    items={members}
    getText={member => member.label}
    getKey={member => staffKeyToParam(member.key)}
    // No regular lessons: listed last (service order), grayed in the
    // dropdown only -- the selected name itself stays plain.
    renderOption={member =>
      member.teaches ? (
        member.label
      ) : (
        <span className="staff-option--no-lessons">{member.label}</span>
      )
    }
    value={value}
    onSelect={member =>
      onChange(member ? staffKeyToParam(member.key) : undefined)
    }
    placeholder={placeholder}
    className={className}
    loading={loading}
    disabled={disabled}
  />
);
