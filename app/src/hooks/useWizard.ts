import { useReducer, useMemo } from "react";
import type { Session, TimeSlotGroup } from "../types";

type WizardState = {
  currentStep: number;
  selections: Map<number, Session>;
  skipped: Set<number>;
  currentSelection: Session | null;
};

type WizardAction =
  | { type: "SELECT_SESSION"; session: Session }
  | { type: "NEXT" }
  | { type: "SKIP" }
  | { type: "GO_BACK"; prevSelection: Session | null }
  | { type: "RESTART" };

function wizardReducer(state: WizardState, action: WizardAction): WizardState {
  switch (action.type) {
    case "SELECT_SESSION":
      return { ...state, currentSelection: action.session };

    case "NEXT":
      return {
        ...state,
        selections: new Map(state.selections).set(
          state.currentStep,
          state.currentSelection!
        ),
        skipped: (() => {
          const s = new Set(state.skipped);
          s.delete(state.currentStep);
          return s;
        })(),
        currentStep: state.currentStep + 1,
        currentSelection: null,
      };

    case "SKIP":
      return {
        ...state,
        skipped: new Set(state.skipped).add(state.currentStep),
        selections: (() => {
          const m = new Map(state.selections);
          m.delete(state.currentStep);
          return m;
        })(),
        currentStep: state.currentStep + 1,
        currentSelection: null,
      };

    case "GO_BACK":
      return {
        ...state,
        currentStep: state.currentStep - 1,
        currentSelection: action.prevSelection,
      };

    case "RESTART":
      return {
        currentStep: 0,
        selections: new Map(),
        skipped: new Set(),
        currentSelection: null,
      };
  }
}

export function useWizard(groups: TimeSlotGroup[]) {
  const [state, dispatch] = useReducer(wizardReducer, {
    currentStep: 0,
    selections: new Map<number, Session>(),
    skipped: new Set<number>(),
    currentSelection: null,
  });

  const actions = useMemo(
    () => ({
      selectSession: (session: Session) =>
        dispatch({ type: "SELECT_SESSION", session }),
      next: () => dispatch({ type: "NEXT" }),
      skip: () => dispatch({ type: "SKIP" }),
      goBack: () =>
        dispatch({
          type: "GO_BACK",
          prevSelection:
            state.selections.get(state.currentStep - 1) ?? null,
        }),
      restart: () => dispatch({ type: "RESTART" }),
    }),
    [state.selections, state.currentStep]
  );

  return {
    currentStep: state.currentStep,
    selections: state.selections,
    skipped: state.skipped,
    currentSelection: state.currentSelection,
    isComplete: state.currentStep >= groups.length,
    totalSteps: groups.length,
    ...actions,
  };
}
