import { createContext, useContext } from "react";

interface FieldIds {
  id: string;
  labelId: string;
}

export const FieldContext = createContext<FieldIds | null>(null);

/** Get IDs from the enclosing Field, used to label inner controls without passing as props */
export const useField = () => useContext(FieldContext);
