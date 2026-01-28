import { useState } from 'react';
import { useRouter } from 'next/router';

const CreatePaste = () => {
    const [text, setText] = useState('');
    const [expiry, setExpiry] = useState('');
    const router = useRouter();

    const handleSubmit = async (e) => {
        e.preventDefault();
        const response = await fetch('/api/pastes', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text, expiry }),
        });
        const data = await response.json();
        router.push(`/pastes/${data.id}`);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Enter your paste here..."
                className="w-full h-40 p-2 border rounded"
                required
            />
            <input
                type="text"
                value={expiry}
                onChange={(e) => setExpiry(e.target.value)}
                placeholder="Optional expiry time (e.g., 1h, 1d)"
                className="w-full p-2 border rounded"
            />
            <button type="submit" className="w-full p-2 bg-blue-500 text-white rounded">Create Paste</button>
        </form>
    );
};

export default CreatePaste;