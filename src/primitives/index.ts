// The UI primitives layer: the only place outside of which antd may not be
// imported (lint rule in .eslintrc.json). Generic building blocks only: no
// scopes, roles, tracks, staff or time slots, and no imports from services,
// elements, types, constants, contexts or hooks. See docs/adr/0004-ui-primitives-layer.md.

// antd components used as they are.
export {
  App,
  AutoComplete,
  Avatar,
  Badge,
  Button,
  Card,
  Checkbox,
  Col,
  ConfigProvider,
  Descriptions,
  Divider,
  Drawer,
  Dropdown,
  Empty,
  Flex,
  Form,
  Input,
  Layout,
  List,
  Menu,
  Modal,
  Popconfirm,
  Radio,
  Result,
  Row,
  Segmented,
  Select,
  Space,
  Spin,
  Switch,
  Table,
  Tabs,
  Tag,
  Tooltip,
  Typography,
  message,
  // antd's theme helpers (getDesignToken, ...); `theme` below is the app's
  // ThemeConfig.
  theme as antdTheme,
} from "antd";
export type {
  ButtonProps,
  CardProps,
  DrawerProps,
  FormInstance,
  MenuProps,
  ModalProps,
  SelectProps,
  TableProps,
  ThemeConfig,
} from "antd";
export type { TableColumnsType as ColumnsType } from "antd";
export { default as heIL } from "antd/locale/he_IL";

// The app theme.
export { theme, THEME_ROOT_CLASS } from "./theme";

// Wrappers with app defaults.
export { AppAlert } from "./AppAlert";
export type { AppAlertProps } from "./AppAlert";
export { AppButton } from "./AppButton";
export type { AppButtonProps } from "./AppButton";
export { AppDrawer } from "./AppDrawer";
export type { AppDrawerProps } from "./AppDrawer";
export { AppForm } from "./AppForm";
export type { AppFormProps } from "./AppForm";
export { AppModal } from "./AppModal";
export type { AppModalProps } from "./AppModal";
export { AppTable } from "./AppTable";
export { ACTIONS_COLUMN_KEY } from "./cardsModel";
export type {
  AppTableColumn,
  AppTableColumns,
  AppTablePagination,
  AppTableProps,
} from "./AppTable";
export type { CardSlot } from "./cardsModel";
export { DataCard } from "./DataCard";
export type { DataCardProps, DataCardRow } from "./DataCard";
export { BottomSheet } from "./BottomSheet";
export type { BottomSheetProps } from "./BottomSheet";
export { FormFooter } from "./FormFooter";
export type { FormFooterProps } from "./FormFooter";
export { FormItem } from "./FormItem";
export type { FormItemProps } from "./FormItem";
export { PageCard } from "./PageCard";
export type { PageCardProps } from "./PageCard";
export { PageLoading } from "./PageLoading";
export type { PageLoadingProps } from "./PageLoading";
export { PageTitle } from "./PageTitle";
export type { PageTitleProps } from "./PageTitle";
export { CountIcon } from "./CountIcon";
export type { CountIconProps } from "./CountIcon";
export { ToggleGroup } from "./ToggleGroup";
export type {
  ToggleGroupColor,
  ToggleGroupOption,
  ToggleGroupProps,
} from "./ToggleGroup";

// Shared actions: one look and one order (#339).
export { ACTIONS, ACTION_ORDER, actionMenuItem } from "./actions";
export type { Action, ActionSpec } from "./actions";
export { ActionButton } from "./ActionButton";
export type { ActionButtonProps } from "./ActionButton";
export { ActionBar } from "./ActionBar";
export type { ActionBarActions, ActionBarProps } from "./ActionBar";
export {
  confirmDanger,
  confirmDelete,
  modalFooter,
  okFirstFooter,
} from "./modalFooter";
export type { ConfirmDeleteProps } from "./modalFooter";

// Small display pieces.
export { EmailText } from "./EmailText";
export type { EmailTextProps } from "./EmailText";

// Filter bar and search.
export { FilterField } from "./FilterField";
export { FilterPlace } from "./FilterPlace";
export { FilterSelect } from "./FilterSelect";
export { FiltersBar } from "./FiltersBar";
export { TextSearch } from "./TextSearch";
export type {
  TextSearchExtraOption,
  TextSearchFilterProps,
  TextSearchPickProps,
  TextSearchProps,
} from "./TextSearch";

// Mode setting (ADR 0007).
export { usePrimitivesMode } from "./PrimitivesModeContext";
export type { PrimitivesMode } from "./PrimitivesModeContext";
export { PrimitivesModeProvider } from "./PrimitivesModeProvider";
export type { PrimitivesModeProviderProps } from "./PrimitivesModeProvider";
