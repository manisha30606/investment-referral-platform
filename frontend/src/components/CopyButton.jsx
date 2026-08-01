import { useState } from 'react';
import { Check, Copy } from '@phosphor-icons/react';
import { Button } from './Button';

const CONFIRM_DURATION_MS = 1500;

export function CopyButton({ value, label = 'Copy' }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), CONFIRM_DURATION_MS);
  };

  return (
    <Button variant="secondary" onClick={() => void handleCopy()}>
      <span className="inline-flex items-center gap-1.5">
        {copied ? (
          <>
            <Check size={16} weight="bold" />
            Copied
          </>
        ) : (
          <>
            <Copy size={16} />
            {label}
          </>
        )}
      </span>
    </Button>
  );
}
