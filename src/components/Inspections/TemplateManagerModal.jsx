import React, { useState, useEffect } from 'react';
import Modal from '../Common/Modal';
import Button from '../Common/Button';
import { inspectionsService } from '../../backend/services/inspections';
import { Trash2, Plus, Edit2, Check, X, FileText } from 'lucide-react';

const TemplateManagerModal = ({ isOpen, onClose }) => {
    const [templates, setTemplates] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Form state
    const [editingTemplate, setEditingTemplate] = useState(null); // null = list view
    const [formData, setFormData] = useState({ name: '', type: 'routine', sections: [] });

    // Section/Item building state
    const [newSectionName, setNewSectionName] = useState('');
    const [newItemLabel, setNewItemLabel] = useState('');
    const [activeSectionIndex, setActiveSectionIndex] = useState(null);

    const loadTemplates = async () => {
        setLoading(true);
        try {
            const data = await inspectionsService.fetchTemplates();
            setTemplates(data || []);
        } catch (err) {
            setError(err.message || 'Failed to load templates');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isOpen) {
            loadTemplates();
        }
    }, [isOpen]);

    const handleCreateNew = () => {
        setEditingTemplate('new');
        setFormData({ 
            name: '', 
            type: 'routine', 
            sections: [
                { name: 'General', items: [{ label: 'Walls & Ceiling' }, { label: 'Floors' }, { label: 'Lighting' }] }
            ] 
        });
    };

    const handleEdit = (tmpl) => {
        setEditingTemplate(tmpl.id);
        setFormData({ name: tmpl.name, type: tmpl.type, sections: JSON.parse(JSON.stringify(tmpl.sections || [])) });
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Delete this template?')) return;
        try {
            await inspectionsService.deleteTemplate(id);
            loadTemplates();
        } catch (err) {
            alert('Failed to delete template: ' + err.message);
        }
    };

    const handleSaveTemplate = async () => {
        if (!formData.name) return alert('Template name is required');
        
        try {
            if (editingTemplate === 'new') {
                await inspectionsService.createTemplate(formData);
            } else {
                await inspectionsService.updateTemplate(editingTemplate, formData);
            }
            setEditingTemplate(null);
            loadTemplates();
        } catch (err) {
            alert('Failed to save template: ' + err.message);
        }
    };

    // Builder logic
    const addSection = () => {
        if (!newSectionName.trim()) return;
        setFormData(prev => ({
            ...prev,
            sections: [...prev.sections, { name: newSectionName.trim(), items: [] }]
        }));
        setNewSectionName('');
    };

    const removeSection = (index) => {
        setFormData(prev => ({
            ...prev,
            sections: prev.sections.filter((_, i) => i !== index)
        }));
    };

    const addItem = (sectionIndex) => {
        if (!newItemLabel.trim()) return;
        const newSections = [...formData.sections];
        newSections[sectionIndex].items.push({ label: newItemLabel.trim() });
        setFormData({ ...formData, sections: newSections });
        setNewItemLabel('');
        setActiveSectionIndex(null);
    };

    const removeItem = (sectionIndex, itemIndex) => {
        const newSections = [...formData.sections];
        newSections[sectionIndex].items = newSections[sectionIndex].items.filter((_, i) => i !== itemIndex);
        setFormData({ ...formData, sections: newSections });
    };

    if (editingTemplate) {
        return (
            <Modal isOpen={isOpen} onClose={() => setEditingTemplate(null)} title={editingTemplate === 'new' ? 'Create Template' : 'Edit Template'} size="2xl">
                <div className="space-y-6 h-[70vh] flex flex-col">
                    <div className="grid grid-cols-2 gap-4 shrink-0">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Template Name</label>
                            <input
                                type="text"
                                value={formData.name}
                                onChange={e => setFormData({ ...formData, name: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                                placeholder="e.g. Standard Move-Out"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Default Type</label>
                            <select
                                value={formData.type}
                                onChange={e => setFormData({ ...formData, type: e.target.value })}
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                            >
                                <option value="routine">Routine</option>
                                <option value="move_in">Move In</option>
                                <option value="move_out">Move Out</option>
                                <option value="maintenance">Maintenance</option>
                                <option value="safety">Safety</option>
                                <option value="final_turnover">Final Turnover</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-4 border-t border-b border-gray-200 py-4">
                        <div className="flex items-center gap-2 mb-4">
                            <input
                                type="text"
                                value={newSectionName}
                                onChange={e => setNewSectionName(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && addSection()}
                                placeholder="New Section Name (e.g. Kitchen)..."
                                className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg"
                            />
                            <Button size="sm" variant="outline" onClick={addSection}>Add Section</Button>
                        </div>

                        {formData.sections.map((section, sIdx) => (
                            <div key={sIdx} className="bg-gray-50 border border-gray-200 rounded-xl overflow-hidden">
                                <div className="bg-gray-100 px-3 py-2 border-b border-gray-200 flex justify-between items-center">
                                    <h4 className="font-bold text-gray-800">{section.name}</h4>
                                    <button onClick={() => removeSection(sIdx)} className="p-1 text-gray-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                                </div>
                                <div className="p-3 space-y-2">
                                    {section.items.map((item, iIdx) => (
                                        <div key={iIdx} className="flex justify-between items-center bg-white p-2 rounded border border-gray-200 text-sm">
                                            <span>{item.label}</span>
                                            <button onClick={() => removeItem(sIdx, iIdx)} className="text-gray-400 hover:text-red-600"><X className="h-4 w-4" /></button>
                                        </div>
                                    ))}
                                    
                                    {activeSectionIndex === sIdx ? (
                                        <div className="flex items-center gap-2 mt-2">
                                            <input
                                                type="text"
                                                autoFocus
                                                value={newItemLabel}
                                                onChange={e => setNewItemLabel(e.target.value)}
                                                onKeyDown={e => e.key === 'Enter' && addItem(sIdx)}
                                                placeholder="Item label (e.g. Refrigerator)..."
                                                className="flex-1 px-2 py-1.5 text-sm border border-gray-300 rounded"
                                            />
                                            <button onClick={() => addItem(sIdx)} className="p-1.5 bg-primary-100 text-primary-700 rounded hover:bg-primary-200"><Check className="h-4 w-4" /></button>
                                            <button onClick={() => { setActiveSectionIndex(null); setNewItemLabel(''); }} className="p-1.5 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"><X className="h-4 w-4" /></button>
                                        </div>
                                    ) : (
                                        <button 
                                            onClick={() => { setActiveSectionIndex(sIdx); setNewItemLabel(''); }}
                                            className="text-xs font-medium text-primary-600 hover:text-primary-700 flex items-center gap-1 mt-2"
                                        >
                                            <Plus className="h-3 w-3" /> Add Item
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="flex justify-end gap-3 shrink-0">
                        <Button variant="outline" onClick={() => setEditingTemplate(null)}>Cancel</Button>
                        <Button onClick={handleSaveTemplate}>Save Template</Button>
                    </div>
                </div>
            </Modal>
        );
    }

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Inspection Templates" size="xl">
            <div className="space-y-4">
                <div className="flex justify-between items-center bg-gray-50 p-3 rounded-lg border border-gray-200">
                    <p className="text-sm text-gray-600">Templates are reusable checklists that can be attached to new inspections.</p>
                    <Button size="sm" onClick={handleCreateNew}><Plus className="h-4 w-4 mr-1" /> New</Button>
                </div>

                {loading ? (
                    <div className="text-center py-10 text-gray-500">Loading templates...</div>
                ) : templates.length === 0 ? (
                    <div className="text-center py-10 text-gray-500 border border-dashed rounded-xl">No templates created yet.</div>
                ) : (
                    <div className="grid gap-3">
                        {templates.map(tmpl => (
                            <div key={tmpl.id} className="flex justify-between items-center p-3 bg-white border border-gray-200 rounded-xl hover:border-primary-300">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-primary-50 text-primary-600 rounded-lg">
                                        <FileText className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-900">{tmpl.name}</h4>
                                        <p className="text-xs text-gray-500">{tmpl.type} • {(tmpl.sections || []).reduce((acc, s) => acc + (s.items?.length || 0), 0)} checklist items</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Button size="sm" variant="outline" onClick={() => handleEdit(tmpl)}><Edit2 className="h-4 w-4" /></Button>
                                    <Button size="sm" variant="outline" onClick={() => handleDelete(tmpl.id)} className="text-red-600 hover:bg-red-50 hover:border-red-200"><Trash2 className="h-4 w-4" /></Button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default TemplateManagerModal;
