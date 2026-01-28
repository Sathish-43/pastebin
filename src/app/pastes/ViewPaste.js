import { useEffect, useState } from 'react';

const ViewPaste = ({ id }) => {
    const [paste, setPaste] = useState(null);

    useEffect(() => {
        const fetchPaste = async () => {
            const response = await fetch(`/api/pastes/${id}`);
            const data = await response.json();
            setPaste(data);
        };
        fetchPaste();
    }, [id]);

    if (!paste) return <div>Loading...</div>;

    return (
        <div className="p-4 border rounded">
            <h1 className="text-xl font-bold">Paste</h1>
            <p>{paste.text}</p>
            {paste.expiry && <p className="text-gray-500">Expires in: {paste.expiry}</p>}
        </div>
    );
};

export default ViewPaste;