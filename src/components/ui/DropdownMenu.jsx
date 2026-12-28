import React, { useState, useRef, useEffect, useLayoutEffect, useId } from 'react';
import { createPortal } from 'react-dom';
import { MoreHorizontal } from 'lucide-react';

export function DropdownMenu({ triggerIcon, children }) {
  const [isOpen, setIsOpen] = useState(false);
  const [position, setPosition] = useState(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);
  const focusLastItemOnOpen = useRef(false);
  const menuId = `action-menu-${useId()}`;

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (
        !triggerRef.current?.contains(event.target) &&
        !menuRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        setIsOpen(false);
        triggerRef.current?.focus();
      }
    };
    const handleOtherMenuOpen = (event) => {
      if (event.detail !== menuId) setIsOpen(false);
    };
    const closeOnViewportChange = () => setIsOpen(false);

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('scroll', closeOnViewportChange, true);
    document.addEventListener('nexzivo:action-menu-open', handleOtherMenuOpen);
    window.addEventListener('resize', closeOnViewportChange);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('scroll', closeOnViewportChange, true);
      document.removeEventListener('nexzivo:action-menu-open', handleOtherMenuOpen);
      window.removeEventListener('resize', closeOnViewportChange);
    };
  }, [isOpen, menuId]);

  useLayoutEffect(() => {
    if (!isOpen || !triggerRef.current || !menuRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const menuRect = menuRef.current.getBoundingClientRect();
    const margin = 8;
    const menuHeight = Math.min(menuRect.height, window.innerHeight - margin * 2);
    const spaceBelow = window.innerHeight - triggerRect.bottom - margin;
    const spaceAbove = triggerRect.top - margin;
    const openBelow = spaceBelow >= menuHeight || spaceBelow >= spaceAbove;
    const top = openBelow
      ? Math.min(triggerRect.bottom + margin, window.innerHeight - menuHeight - margin)
      : Math.max(margin, triggerRect.top - menuHeight - margin);
    const left = Math.max(
      margin,
      Math.min(triggerRect.right - menuRect.width, window.innerWidth - menuRect.width - margin)
    );

    setPosition({ top, left });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !position || !menuRef.current) return;
    const items = menuRef.current.querySelectorAll('[role="menuitem"]:not([disabled])');
    const item = focusLastItemOnOpen.current ? items[items.length - 1] : items[0];
    item?.focus();
    focusLastItemOnOpen.current = false;
  }, [isOpen, position]);

  const toggleMenu = (event) => {
    event.stopPropagation();
    if (!isOpen) {
      setPosition(null);
      focusLastItemOnOpen.current = false;
      document.dispatchEvent(new CustomEvent('nexzivo:action-menu-open', { detail: menuId }));
    }
    setIsOpen((open) => !open);
  };

  const handleMenuKeyDown = (event) => {
    const items = Array.from(
      menuRef.current?.querySelectorAll('[role="menuitem"]:not([disabled])') || []
    );
    const focusedIndex = items.indexOf(document.activeElement);
    let nextIndex;

    if (event.key === 'ArrowDown') nextIndex = (focusedIndex + 1) % items.length;
    else if (event.key === 'ArrowUp') nextIndex = (focusedIndex - 1 + items.length) % items.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = items.length - 1;
    else return;

    event.preventDefault();
    items[nextIndex]?.focus();
  };

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={toggleMenu}
        aria-label="Open actions"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={menuId}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            if (!isOpen) {
              focusLastItemOnOpen.current = event.key === 'ArrowUp';
              setPosition(null);
              document.dispatchEvent(new CustomEvent('nexzivo:action-menu-open', { detail: menuId }));
              setIsOpen(true);
            }
          }
        }}
        className="inline-flex items-center justify-center text-text-muted hover:text-navy p-1.5 rounded-lg hover:bg-muted-bg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {triggerIcon || <MoreHorizontal className="h-4 w-4" />}
      </button>

      {isOpen && createPortal(
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-orientation="vertical"
          onKeyDown={handleMenuKeyDown}
          onClick={(event) => event.stopPropagation()}
          style={{
            position: 'fixed',
            top: position?.top ?? 0,
            left: position?.left ?? 0,
            visibility: position ? 'visible' : 'hidden',
          }}
          className="z-[1000] w-48 max-w-[calc(100vw-1rem)] max-h-[calc(100vh-1rem)] overflow-y-auto rounded-lg bg-surface border border-border shadow-lg focus:outline-none"
        >
          <div className="py-1">
            {React.Children.map(children, (child) => {
              if (!React.isValidElement(child) || child.type === DropdownSeparator) return child;
              return React.cloneElement(child, {
                onClick: (event) => {
                  setIsOpen(false);
                  child.props.onClick?.(event);
                },
              });
            })}
          </div>
        </div>,
        document.body
      )}
    </>
  );
}

export function DropdownItem({
  onClick,
  children,
  className = '',
  icon: Icon,
  danger = false,
  disabled = false,
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      role="menuitem"
      tabIndex={-1}
      disabled={disabled}
      className={`w-full text-left px-3.5 py-2 text-sm flex items-center transition-colors focus:outline-none focus:bg-muted-bg ${
        danger ? 'text-danger hover:bg-danger/10' : 'text-navy hover:bg-muted-bg'
      } ${
        disabled ? 'cursor-not-allowed opacity-50' : ''
      } ${className}`}
    >
      {Icon && <Icon className="mr-2 h-4 w-4" />}
      {children}
    </button>
  );
}

export function DropdownSeparator() {
  return <div role="separator" className="my-1 border-t border-border" />;
}
