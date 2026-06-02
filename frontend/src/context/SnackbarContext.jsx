import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { IoCheckmarkCircleOutline, IoCloseCircleOutline, IoClose } from 'react-icons/io5';
import { v4 as uuidv4 } from 'uuid';

const SnackbarContext = createContext();
export const useSnackbar = () => useContext(SnackbarContext);

export const SnackbarProvider = ({ children }) => {
  const [snackbars, setSnackbars] = useState([]);

  const removeSnackbar = useCallback((id) => {
    setSnackbars((prev) =>
      prev.map((s) => (s.id === id ? { ...s, closing: true } : s))
    );

    setTimeout(() => {
      setSnackbars((prev) => prev.filter((s) => s.id !== id));
    }, 300);
  }, []);

  const showSnackbar = (message, type = 'success') => {
    const id = uuidv4();
    const newSnackbar = {
      id,
      message,
      type,
      closing: false,
      visible: false, // start hidden
    };

    setSnackbars((prev) => [...prev, newSnackbar]);

    // Let React mount the snackbar, then trigger the animation
    requestAnimationFrame(() => {
      setSnackbars((prev) =>
        prev.map((s) => (s.id === id ? { ...s, visible: true } : s))
      );
    });

    setTimeout(() => removeSnackbar(id), 3000);
  };

  const getStyles = (type) => {
    switch (type) {
      case 'success':
        return 'bg-green-600 border-green-500 text-white';
      case 'error':
        return 'bg-red-600 border-red-500 text-white';
      default:
        return 'bg-gray-800 border-gray-700 text-white';
    }
  };

  return (
    <SnackbarContext.Provider value={{ showSnackbar }}>
      {children}

      <div className="fixed top-6 right-6 z-[9999] flex flex-col items-end gap-3 pointer-events-none">
        {snackbars.map(({ id, message, type, closing, visible }) => (
          <div
            key={id}
            className={`
              flex items-center gap-3 px-4 py-3 rounded-md border shadow-lg min-w-[250px] max-w-sm
              transform transition-all duration-300 ease-in-out pointer-events-auto
              ${getStyles(type)}
              ${closing
                ? 'opacity-0 translate-x-6 scale-95'
                : visible
                ? 'opacity-100 translate-x-0 scale-100'
                : 'opacity-0 translate-x-6 scale-95'}
            `}
          >
            <span>
              {type === 'success' ? (
                <IoCheckmarkCircleOutline className="text-2xl" />
              ) : (
                <IoCloseCircleOutline className="text-2xl" />
              )}
            </span>

            <div className="flex-grow text-sm font-medium">{message}</div>

            <button
              onClick={() => removeSnackbar(id)}
              className="ml-2 focus:outline-none text-white hover:opacity-75"
            >
              <IoClose className="text-xl" />
            </button>
          </div>
        ))}
      </div>
    </SnackbarContext.Provider>
  );
};
