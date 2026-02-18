import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";

export function CurrencyInput({ value, onChange, placeholder = "0,00", ...props }) {
  const [displayValue, setDisplayValue] = useState("");

  useEffect(() => {
    if (value === "" || value === null || value === undefined) {
      setDisplayValue("");
    } else {
      const numValue = typeof value === "string" ? parseFloat(value) : value;
      if (!isNaN(numValue)) {
        setDisplayValue(formatCurrency(numValue));
      }
    }
  }, [value]);

  const formatCurrency = (num) => {
    return num.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  };

  const handleChange = (e) => {
    let inputValue = e.target.value;
    
    // Remove caracteres especiais, mantendo apenas dígitos, . e ,
    const cleaned = inputValue.replace(/[^\d.,]/g, "");
    
    if (!cleaned) {
      setDisplayValue("");
      onChange("");
      return;
    }
    
    // Converte formato PT-BR para número: 10.000,50 -> 10000.50
    const normalized = cleaned.replace(/\./g, "").replace(",", ".");
    const numericValue = parseFloat(normalized) || 0;
    
    // Formata e atualiza
    const formatted = formatCurrency(numericValue);
    setDisplayValue(formatted);
    onChange(numericValue);
  };

  const handleKeyDown = (e) => {
    // Permite: backspace, delete, tab, escape, enter
    if ([8, 9, 27, 13, 46].indexOf(e.keyCode) !== -1 ||
      // Permite: Ctrl+A, Ctrl+C, Ctrl+V, Ctrl+X
      (e.keyCode === 65 && e.ctrlKey === true) ||
      (e.keyCode === 67 && e.ctrlKey === true) ||
      (e.keyCode === 86 && e.ctrlKey === true) ||
      (e.keyCode === 88 && e.ctrlKey === true)) {
      return;
    }
    // Garante que é um número
    if ((e.shiftKey || (e.keyCode < 48 || e.keyCode > 57)) && (e.keyCode < 96 || e.keyCode > 105)) {
      e.preventDefault();
    }
  };

  return (
    <Input
      {...props}
      type="text"
      value={displayValue}
      onChange={handleChange}
      onKeyDown={handleKeyDown}
      placeholder={placeholder}
    />
  );
}