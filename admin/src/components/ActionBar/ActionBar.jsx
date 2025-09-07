import React from "react";
import "./ActionBar.css";

const ActionBar = ({
  searchPlaceholder,
  searchValue,
  onSearchChange,
  onAddClick,
  addButtonLabel,
  onImportFile,
}) => {
  return (
    <div className="action-bar">
      <input
        type="text"
        placeholder={searchPlaceholder}
        value={searchValue}
        onChange={onSearchChange}
      />

      <button onClick={onAddClick}>{addButtonLabel}</button>

      <label htmlFor="file">
        Thêm file Excel
        <input
          id="file"
          type="file"
          accept=".xlsx, .xls"
          onChange={onImportFile}
          hidden
        />
      </label>
    </div>
  );
};

export default ActionBar;
