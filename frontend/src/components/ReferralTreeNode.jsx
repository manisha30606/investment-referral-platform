import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../lib/cn';

function focusSibling(current, direction) {
  const root = current.closest('[role="tree"]');
  if (!root) return;
  const items = Array.from(root.querySelectorAll('[role="treeitem"] > button'));
  const index = items.indexOf(current);
  items[index + direction]?.focus();
}

function LevelChip({ level, isRoot }) {
  return (
    <span
      className={cn(
        'ml-auto inline-flex h-5 shrink-0 items-center justify-center rounded-full border px-2 font-mono text-[10px] tabular-nums',
        isRoot ? 'border-gold/50 bg-gold/10 text-gold' : 'border-border text-muted',
      )}
    >
      {isRoot ? 'You' : `L${level}`}
    </span>
  );
}

function TreeNode({ name, level, children, isExpanded = true, isRoot = false }) {
  const [expanded, setExpanded] = useState(isExpanded);
  const hasChildren = Boolean(children && children.length > 0);

  const toggle = () => hasChildren && setExpanded((v) => !v);

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      focusSibling(event.currentTarget, 1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      focusSibling(event.currentTarget, -1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      toggle();
    }
  };

  return (
    <li role="treeitem" aria-expanded={hasChildren ? expanded : undefined} className="list-none">
      <button
        type="button"
        onClick={toggle}
        onKeyDown={handleKeyDown}
        disabled={!hasChildren}
        className={cn(
          'flex w-full items-center gap-2 rounded-control px-1 py-1 text-left',
          'hover:bg-raised/60 focus:outline-none focus:ring-2 focus:ring-gold/30',
          'disabled:cursor-default',
        )}
      >
        {hasChildren ? (
          <svg
            className={cn(
              'h-3 w-3 shrink-0 text-muted transition-transform',
              expanded && 'rotate-90',
            )}
            viewBox="0 0 12 12"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M4 2.5 8 6l-4 3.5"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-mint" />
        )}
        <span className="truncate font-sans text-sm text-parchment">{name}</span>
        <LevelChip level={level} isRoot={isRoot} />
      </button>
      <AnimatePresence initial={false}>
        {hasChildren && expanded && (
          <motion.ul
            role="group"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 100, damping: 20 }}
            className="ml-[5px] flex flex-col gap-1 overflow-hidden border-l border-dashed border-border pl-4 pt-1"
          >
            {children.map((child) => (
              <TreeNode
                key={child.id}
                name={child.name}
                level={child.level}
                children={child.children}
              />
            ))}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  );
}

export function ReferralTreeNode(props) {
  return (
    <ul role="tree" className="flex flex-col gap-1">
      <TreeNode {...props} isRoot={props.isRoot ?? true} />
    </ul>
  );
}
