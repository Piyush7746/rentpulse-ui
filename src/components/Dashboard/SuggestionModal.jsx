import React, { useState } from 'react';
import { Send, Lightbulb, X } from 'lucide-react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { useAuth } from '../../contexts/AuthContext';
import { API_URL } from '../../config/api';

const SuggestionModal = ({ isOpen, onClose }) => {
    const [content, setContent] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');
    const { user } = useAuth(); // Get user from context directly if needed for immediate token use, though logic often passed in.
    // Ideally we use logic hook, but for a simple isolated modal, self-contained submit is fine 
    // OR verify if we should pass onSubmit prop.
    // The plan said "Integrate logic in useDashboardLogic", so let's stick to props OR internal fetch if easier to keep header clean.
    // Let's use internal fetch for self-containment unless complex state needed. 
    // Actually, to use global token headers properly, we might want to use a service or the passed submit handler.
    // Let's implement handlesSubmit internally using the auth context token or standard fetch wrapper if available.
    // Checking authService... it uses fetch directly. We can replicate.

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;

        setIsSubmitting(true);
        setError('');

        try {
            // We need the session/token. 
            // Assuming auth middleware on backend requires it.
            // Usually we might generic 'api' helper. For now standard fetch.
            const session = JSON.parse(localStorage.getItem('session'));
            const token = session?.access_token;

            const response = await fetch(`${API_URL}/suggestions`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    content,
                    userId: user.id
                })
            });

            if (!response.ok) throw new Error('Failed to submit suggestion');

            setSuccess(true);
            setTimeout(() => {
                setSuccess(false);
                setContent('');
                onClose();
            }, 2000);

        } catch (err) {
            setError('Something went wrong. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Modal
            isOpen={isOpen}
            onClose={onClose}
            title={success ? "Thank You!" : "Make a Suggestion"}
            maxWidth="max-w-lg"
        >
            {success ? (
                <div className="text-center py-8">
                    <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <Send className="h-8 w-8 text-green-600" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">Feedback Received!</h3>
                    <p className="text-gray-500">
                        Thanks for helping us improve. We review every suggestion.
                    </p>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 flex gap-3">
                        <Lightbulb className="h-5 w-5 text-blue-600 flex-shrink-0" />
                        <p className="text-sm text-blue-800">
                            Have an idea for a new feature or improvement? Let us know!
                        </p>
                    </div>

                    <div>
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="I wish I could..."
                            rows={4}
                            className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 outline-none transition-all resize-none"
                            required
                        />
                    </div>

                    {error && <p className="text-sm text-red-500">{error}</p>}

                    <div className="flex justify-end gap-3 pt-2">
                        <Button type="button" variant="ghost" onClick={onClose}>
                            Cancel
                        </Button>
                        <Button type="submit" isLoading={isSubmitting} disabled={!content.trim()}>
                            Submit Suggestion
                        </Button>
                    </div>
                </form>
            )}
        </Modal>
    );
};

export default SuggestionModal;
