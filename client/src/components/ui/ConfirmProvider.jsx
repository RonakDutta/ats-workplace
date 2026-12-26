import React, { useCallback, useRef, useState } from "react";
import Modal from "./Modal";
import Button from "./Button";
import { Field, Input } from "./Field";
import { ConfirmContext } from "./confirm-context";

export function ConfirmProvider({ children }) {
  const [request, setRequest] = useState(null);
  const [text, setText] = useState("");
  const resolverRef = useRef(null);

  const confirm = useCallback((options) => {
    setRequest({
      title: "Are you sure?",
      confirmLabel: "Confirm",
      cancelLabel: "Cancel",
      ...options,
    });
    setText(options.input?.value ?? "");
    return new Promise((resolve) => {
      resolverRef.current = resolve;
    });
  }, []);

  const settle = useCallback((result) => {
    setRequest(null);
    resolverRef.current?.(result);
    resolverRef.current = null;
  }, []);
  const cancel = useCallback(() => settle(false), [settle]);

  const handleSubmit = (event) => {
    event.preventDefault();
    settle(request?.input ? text.trim() : true);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal
        open={Boolean(request)}
        onClose={cancel}
        labelledBy="confirm-title"
        describedBy={request?.description ? "confirm-description" : undefined}
      >
        <form onSubmit={handleSubmit} className="p-5 sm:p-6">
          <h2 id="confirm-title" className="font-display text-[20px] leading-snug font-bold break-words">
            {request?.title}
          </h2>
          {request?.description && (
            <p id="confirm-description" className="mt-2 text-muted">
              {request.description}
            </p>
          )}
          {request?.input && (
            <div className="mt-4">
              <Field label={request.input.label} htmlFor="confirm-input">
                <Input
                  id="confirm-input"
                  data-autofocus
                  value={text}
                  maxLength={request.input.maxLength}
                  onChange={(event) => setText(event.target.value)}
                  onFocus={(event) => event.target.select()}
                />
              </Field>
            </div>
          )}
          <div className="flex flex-wrap-reverse sm:flex-nowrap justify-end gap-2 mt-6">
            <Button variant="ghost" onClick={cancel} className="flex-1 sm:flex-none">
              {request?.cancelLabel}
            </Button>
            <Button
              type="submit"
              data-autofocus={request?.input ? undefined : true}
              variant={request?.destructive ? "solidDanger" : "primary"}
              disabled={Boolean(request?.input) && !text.trim()}
              className="flex-1 sm:flex-none"
            >
              {request?.confirmLabel}
            </Button>
          </div>
        </form>
      </Modal>
    </ConfirmContext.Provider>
  );
}
