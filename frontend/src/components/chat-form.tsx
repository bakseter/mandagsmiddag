import { SendHorizontal } from 'lucide-react';
import { useState } from 'react';

import { usePostMessageMutation } from '@/api/message';

const ChatForm = () => {
    const [postMessage, { isLoading: isSending }] = usePostMessageMutation();

    const [draft, setDraft] = useState('');

    const sendMessage = async () => {
        const body = draft.trim();
        if (!body) {
            return;
        }

        setDraft('');
        try {
            await postMessage({ body }).unwrap();
        } catch {
            setDraft(body);
        }
    };

    return (
        <form
            className="flex items-center gap-2"
            onSubmit={(event) => {
                event.preventDefault();
                sendMessage().catch(() => {
                    // Errors are handled inside sendMessage()
                });
            }}
        >
            <input
                type="text"
                value={draft}
                onChange={(event) => {
                    setDraft(event.target.value);
                }}
                placeholder="Skriv en melding..."
                className="flex-1 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm text-zinc-900 shadow-sm outline-none transition focus:border-zinc-400"
            />
            <button
                type="button"
                disabled={isSending || draft.trim() === ''}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50"
            >
                +
            </button>
            <button
                type="submit"
                disabled={isSending || draft.trim() === ''}
                className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-700 disabled:opacity-50"
            >
                <SendHorizontal size={16} />
                Send
            </button>
        </form>
    );
};

export default ChatForm;
