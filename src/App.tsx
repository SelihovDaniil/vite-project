import { useRef, useState, useLayoutEffect, type ChangeEvent } from "react";
import styles from "./app.module.scss";

export default function App() {
  const users = ["user", "qwerty", "test"];

  const [query, setQuery] = useState("");
  const [startPosition, setStartPosition] = useState<number | null>(null);
  const [value, setValue] = useState("");
  const [popoverPos, setPopoverPos] = useState({ top: 0, left: 0 });

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const caretRef = useRef<HTMLSpanElement | null>(null);

  useLayoutEffect(() => {
    if (startPosition === null || !caretRef.current) return;
    const { offsetTop, offsetLeft, offsetHeight } = caretRef.current;

    const scrollTop = textareaRef.current?.scrollTop ?? 0;

    setPopoverPos({
      top: offsetTop - scrollTop + offsetHeight,
      left: offsetLeft,
    });
  }, [startPosition, value]);

  const handleChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    setValue(newValue);

    if (!textareaRef.current) return;

    const cursorIndex = textareaRef.current.selectionStart - 1;
    const lastSymbol = newValue[cursorIndex];

    if (lastSymbol === "@") {
      setStartPosition(cursorIndex);
      setQuery("");
      return;
    }

    if (startPosition !== null) {
      if (!lastSymbol?.match(/[a-zA-Z0-9@]/) || cursorIndex < startPosition) {
        setStartPosition(null);
      } else {
        const sliced = newValue.slice(startPosition + 1);
        const index = sliced.search(/[^a-zA-Z0-9]/);
        const res = sliced.slice(0, index === -1 ? undefined : index);
        setQuery(res);
      }
    }
  };

  const handleBlur = () => {
    setStartPosition(null);
    setQuery("");
  };

  const beforeCaret =
    startPosition !== null ? value.slice(0, startPosition + 1) : "";

  const afterCaret =
    startPosition !== null ? value.slice(startPosition + 1) : "";

  return (
    <div className={styles.wrapper}>
      {startPosition !== null && (
        <div
          className={styles.popover}
          style={{
            top: popoverPos.top,
            left: popoverPos.left,
          }}
        >
          <ul className={styles.list}>
            {users
              .filter((el) => el.startsWith(query))
              .map((el) => (
                <li key={el}>
                  <button
                    onMouseDown={(e) => {
                      e.preventDefault();

                      const sliced = value.slice(startPosition! + 1);
                      const index = sliced.search(/[^a-zA-Z0-9]/);

                      setValue(
                        value.slice(0, startPosition!) +
                          "@" +
                          el +
                          value.slice(
                            index === -1
                              ? value.length
                              : startPosition! + index + 1,
                          ),
                      );

                      setQuery("");
                      setStartPosition(null);
                    }}
                  >
                    {el}
                  </button>
                </li>
              ))}
          </ul>
        </div>
      )}

      <textarea
        value={value}
        ref={textareaRef}
        onChange={handleChange}
        rows={6}
        className={styles.textarea}
        onBlur={handleBlur}
      />

      {startPosition !== null && (
        <div className={styles.mirror}>
          {beforeCaret}
          <span ref={caretRef}>|</span>
          {afterCaret}
        </div>
      )}
    </div>
  );
}
