"use client";

import React, { useState, useEffect } from "react";
import { getAdminFeatures, createFeature, updateFeature, deleteFeature } from "@/app/admin/actions";
import { IconPicker } from "@/components/admin/IconPicker";
import {
    AdminPageHeader,
    AdminMessageAlert,
    AdminButton,
    AdminCard,
    AdminConfirmationDialog,
    AdminLoading
} from "@/components/admin";
import type { Feature } from "@/types";
import { Plus } from "lucide-react";

export default function AdminFeaturesPage() {
    const [features, setFeatures] = useState<Feature[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [editingFeature, setEditingFeature] = useState<Feature | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [deleteConfirm, setDeleteConfirm] = useState<{
        isOpen: boolean;
        feature: Feature | null;
    }>({ isOpen: false, feature: null });

    // Form state
    const [formData, setFormData] = useState({
        title: "",
        description: "",
        icon_name: "document-text",
        icon_color: "text-neon-green",
        href: "",
        is_available: false,
        coming_soon: false,
        display_order: 0,
        generation_cost: 1820 // Default generation cost
    });

    useEffect(() => {
        loadFeatures();
    }, []);

    const loadFeatures = async () => {
        try {
            setLoading(true);
            const result = await getAdminFeatures();
            if (result.success && result.data) {
                setFeatures(result.data);
            } else {
                setError(result.error || "Failed to load features");
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setFormData({
            title: "",
            description: "",
            icon_name: "document-text",
            icon_color: "text-neon-green",
            href: "",
            is_available: false,
            coming_soon: false,
            display_order: features.length,
            generation_cost: 1820 // Default generation cost
        });
        setEditingFeature(null);
        setShowCreateForm(false);
    };

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const result = await createFeature(formData);
            if (result.success) {
                await loadFeatures();
                resetForm();
            } else {
                setError(result.error || "Failed to create feature");
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingFeature) return;

        setIsSubmitting(true);

        try {
            const result = await updateFeature(editingFeature.id, formData);
            if (result.success) {
                await loadFeatures();
                resetForm();
            } else {
                setError(result.error || "Failed to update feature");
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeleteClick = (feature: Feature) => {
        setDeleteConfirm({ isOpen: true, feature });
    };

    const handleDeleteConfirm = async () => {
        if (!deleteConfirm.feature) return;

        try {
            const result = await deleteFeature(deleteConfirm.feature.id);
            if (result.success) {
                await loadFeatures();
                setDeleteConfirm({ isOpen: false, feature: null });
            } else {
                setError(result.error || "Failed to delete feature");
                setDeleteConfirm({ isOpen: false, feature: null });
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Unknown error");
            setDeleteConfirm({ isOpen: false, feature: null });
        }
    };

    const handleDeleteCancel = () => {
        setDeleteConfirm({ isOpen: false, feature: null });
    };

    const handleEdit = (feature: Feature) => {
        setFormData({
            title: feature.title,
            description: feature.description,
            icon_name: feature.icon_name,
            icon_color: feature.icon_color,
            href: feature.href,
            is_available: feature.is_available,
            coming_soon: feature.coming_soon,
            display_order: feature.display_order,
            generation_cost: feature.generation_cost || 1820 // Use feature cost or default
        });
        setEditingFeature(feature);
        setShowCreateForm(true);
    };

    if (loading) {
        return (
            <div className="w-full min-h-screen flex items-center justify-center">
                <AdminLoading variant="spinner" size="md" message="Loading features..." />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <AdminPageHeader
                title="Feature Management"
                description="Manage the features displayed on the landing page"
            />

            {error && (
                <AdminMessageAlert message={error} type="error" onDismiss={() => setError(null)} />
            )}

            {/* Create New Feature Button - Prominent */}
            <div className="bg-gradient-card backdrop-blur-sm rounded-xl border border-border p-4 mb-6">
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-semibold text-foreground mb-1">
                            Feature Management
                        </h2>
                        <p className="text-sm text-muted-foreground">
                            Current Features: {features.length} • Add new features to display on the
                            landing page
                        </p>
                    </div>
                    <AdminButton
                        onClick={() => setShowCreateForm(true)}
                        size="lg"
                        variant="primary"
                        className="flex gap-2 items-center"
                    >
                        <Plus className="w-4 h-4" />
                        Create New Feature
                    </AdminButton>
                </div>
            </div>

            {/* Features List */}
            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-foreground">Current Features</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {features.map((feature) => (
                        <AdminCard key={feature.id} className="p-6">
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center space-x-3">
                                    <div
                                        className={`p-2 rounded-lg border ${
                                            feature.icon_color === "text-neon-green"
                                                ? "border-neon-green bg-neon-green/10"
                                                : "border-neon-cyan bg-neon-cyan/10"
                                        }`}
                                    >
                                        <div className="w-6 h-6">
                                            <svg
                                                className="w-6 h-6"
                                                fill="none"
                                                stroke="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                    strokeWidth={2}
                                                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                                                />
                                            </svg>
                                        </div>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-semibold text-foreground">
                                            {feature.title}
                                        </h3>
                                        <p className="text-sm text-muted-foreground">
                                            Order: {feature.display_order}
                                        </p>
                                    </div>
                                </div>
                                <div className="flex space-x-2">
                                    <AdminButton
                                        size="sm"
                                        variant="secondary"
                                        className="hover:text-background"
                                        onClick={() => handleEdit(feature)}
                                    >
                                        Edit
                                    </AdminButton>
                                    <AdminButton
                                        size="sm"
                                        variant="danger"
                                        onClick={() => handleDeleteClick(feature)}
                                    >
                                        Delete
                                    </AdminButton>
                                </div>
                            </div>

                            <p className="text-sm text-muted-foreground mb-4">
                                {feature.description}
                            </p>

                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-2 flex-wrap gap-2">
                                    <span
                                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                                            feature.is_available
                                                ? "bg-green-500/20 text-green-400 border border-green-500/30"
                                                : "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
                                        }`}
                                    >
                                        {feature.is_available ? "Available" : "Coming Soon"}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                        {feature.href}
                                    </span>
                                    <span className="text-xs text-cyan-400 font-medium">
                                        Cost: {feature.generation_cost || 1820} points
                                    </span>
                                </div>
                            </div>
                        </AdminCard>
                    ))}
                </div>
            </div>

            {/* Create/Edit Form Modal */}
            {showCreateForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-card border border-border rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-semibold text-foreground">
                                    {editingFeature ? "Edit Feature" : "Create New Feature"}
                                </h3>
                                <AdminButton
                                    variant="secondary"
                                    className="hover:text-background"
                                    onClick={resetForm}
                                >
                                    Close
                                </AdminButton>
                            </div>

                            <form
                                onSubmit={editingFeature ? handleUpdate : handleCreate}
                                className="space-y-4"
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-2">
                                            Title *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.title}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    title: e.target.value
                                                })
                                            }
                                            className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
                                            placeholder="Feature title"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-2">
                                            Icon
                                        </label>
                                        <IconPicker
                                            selectedIcon={formData.icon_name}
                                            onIconSelect={(iconName) =>
                                                setFormData({
                                                    ...formData,
                                                    icon_name: iconName
                                                })
                                            }
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-foreground mb-2">
                                        Description *
                                    </label>
                                    <textarea
                                        required
                                        rows={3}
                                        value={formData.description}
                                        onChange={(e) =>
                                            setFormData({
                                                ...formData,
                                                description: e.target.value
                                            })
                                        }
                                        className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
                                        placeholder="Feature description"
                                    />
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-2">
                                            Route Path *
                                        </label>
                                        <input
                                            type="text"
                                            required
                                            value={formData.href}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    href: e.target.value
                                                })
                                            }
                                            className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
                                            placeholder="/feature-path"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-2">
                                            Icon Color
                                        </label>
                                        <select
                                            value={formData.icon_color}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    icon_color: e.target.value
                                                })
                                            }
                                            className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
                                        >
                                            <option value="text-neon-green">Neon Green</option>
                                            <option value="text-neon-cyan">Neon Cyan</option>
                                            <option value="text-primary">Primary</option>
                                            <option value="text-secondary">Secondary</option>
                                        </select>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-2">
                                            Display Order
                                        </label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={formData.display_order}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    display_order: parseInt(e.target.value) || 0
                                                })
                                            }
                                            className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-foreground mb-2">
                                            Generation Cost (Points)
                                        </label>
                                        <input
                                            type="number"
                                            min="1"
                                            required
                                            value={formData.generation_cost}
                                            onChange={(e) =>
                                                setFormData({
                                                    ...formData,
                                                    generation_cost: parseInt(e.target.value) || 1820
                                                })
                                            }
                                            className="w-full px-3 py-2 border border-border rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:border-ring"
                                            placeholder="1820"
                                        />
                                        <p className="text-xs text-muted-foreground mt-1">
                                            Points required per generation for this feature
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center space-x-4">
                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={formData.is_available}
                                            onChange={(e) => {
                                                const isChecked = e.target.checked;
                                                setFormData({
                                                    ...formData,
                                                    is_available: isChecked,
                                                    coming_soon: isChecked ? false : formData.coming_soon
                                                });
                                            }}
                                            className="mr-2"
                                        />
                                        <span className="text-sm text-foreground">Available</span>
                                    </label>

                                    <label className="flex items-center">
                                        <input
                                            type="checkbox"
                                            checked={formData.coming_soon}
                                            onChange={(e) => {
                                                const isChecked = e.target.checked;
                                                setFormData({
                                                    ...formData,
                                                    coming_soon: isChecked,
                                                    is_available: isChecked ? false : formData.is_available
                                                });
                                            }}
                                            className="mr-2"
                                        />
                                        <span className="text-sm text-foreground">Coming Soon</span>
                                    </label>
                                </div>

                                <div className="flex justify-end space-x-3 pt-4">
                                    <AdminButton variant="outline" onClick={resetForm}>
                                        Cancel
                                    </AdminButton>
                                    <AdminButton
                                        type="submit"
                                        variant="primary"
                                        isLoading={isSubmitting}
                                    >
                                        {isSubmitting
                                            ? "Saving..."
                                            : editingFeature
                                              ? "Update Feature"
                                              : "Create Feature"}
                                    </AdminButton>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Dialog */}
            <AdminConfirmationDialog
                isOpen={deleteConfirm.isOpen}
                title="Delete Feature"
                message={`Are you sure you want to delete "${deleteConfirm.feature?.title}"? This action cannot be undone and the feature will be removed from the landing page.`}
                confirmText="Delete Feature"
                cancelText="Cancel"
                variant="danger"
                onConfirm={handleDeleteConfirm}
                onCancel={handleDeleteCancel}
            />
        </div>
    );
}
