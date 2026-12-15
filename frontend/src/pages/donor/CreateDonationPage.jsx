import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, Send } from 'lucide-react';
import { DashboardLayout } from '../../layouts/DashboardLayout';
import { ImageUploadField } from '../../components/ImageUploadField';
import { LocationPickerMap } from '../../components/maps/LocationPickerMap';
import { useAuth } from '../../hooks/useAuth';
import { useAppData } from '../../hooks/useAppData';
import { useToast } from '../../context/ToastContext';
import { formatFullPickupAddress } from '../../services/osmMapService';
import {
  FOOD_CATEGORIES,
  QUANTITY_UNITS,
  toDateTimeLocalValue,
} from '../../utils/formatters';

export function CreateDonationPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { donations, createDonation, updateDonation } = useAppData();
  const { showToast } = useToast();

  const existingDonation = isEditing
    ? donations.find((d) => d.id === id && d.donorId === user?.id)
    : null;

  const defaultPreparedAt = toDateTimeLocalValue(new Date().toISOString());
  const defaultExpiresAt = toDateTimeLocalValue(
    new Date(Date.now() + 8 * 3600 * 1000).toISOString()
  );

  const [form, setForm] = useState({
    title: '',
    category: FOOD_CATEGORIES[0],
    quantityValue: '25',
    quantityUnit: QUANTITY_UNITS[0],
    servings: '25',
    preparedAt: defaultPreparedAt,
    expiresAt: defaultExpiresAt,
    pickupAddress: user?.address || '',
    landmark: '',
    city: 'Hyderabad',
    pinCode: '',
    latitude: 17.385,
    longitude: 78.4867,
    pickupLocation: user?.address || '',
    description: '',
    imageIds: [],
    imageUrl: '',
  });
  const [locationConfirmed, setLocationConfirmed] = useState(isEditing);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditing && existingDonation) {
      setForm({
        title: existingDonation.title,
        category: existingDonation.category,
        quantityValue: String(
          existingDonation.quantityValue || existingDonation.servings || 1
        ),
        quantityUnit: existingDonation.quantityUnit || QUANTITY_UNITS[0],
        servings: String(existingDonation.servings || 1),
        preparedAt: toDateTimeLocalValue(existingDonation.preparedAt),
        expiresAt: toDateTimeLocalValue(existingDonation.expiresAt),
        pickupAddress:
          existingDonation.pickupAddress ||
          existingDonation.pickup_address ||
          existingDonation.pickupLocation ||
          '',
        landmark: existingDonation.landmark || '',
        city: existingDonation.city || '',
        pinCode: existingDonation.pinCode || existingDonation.pincode || '',
        latitude: existingDonation.latitude ?? '',
        longitude: existingDonation.longitude ?? '',
        pickupLocation: existingDonation.pickupLocation,
        description: existingDonation.description,
        imageIds: Array.isArray(existingDonation.imageIds)
          ? existingDonation.imageIds
          : [],
        imageUrl: existingDonation.imageUrl || '',
      });
      setLocationConfirmed(true);
    }
  }, [isEditing, existingDonation]);

  if (isEditing && !existingDonation) {
    return (
      <DashboardLayout title="Donation Not Found">
        <div className="card-surface p-8 text-center">
          <p className="text-sm text-muted">
            This donation could not be found or you do not have permission to edit it.
          </p>
          <button
            type="button"
            onClick={() => navigate('/donor/donations')}
            className="btn-primary mt-4"
          >
            Back to My Donations
          </button>
        </div>
      </DashboardLayout>
    );
  }

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: '' }));
    }
  };

  const handleLocationChange = (nextLocation) => {
    setForm((prev) => ({
      ...prev,
      pickupAddress: nextLocation.pickupAddress,
      landmark: nextLocation.landmark,
      city: nextLocation.city,
      pinCode: nextLocation.pinCode,
      latitude: nextLocation.latitude,
      longitude: nextLocation.longitude,
      pickupLocation: nextLocation.pickupLocation,
    }));
    setLocationConfirmed(false);
    setErrors((prev) => ({
      ...prev,
      pickupAddress: '',
      city: '',
      pinCode: '',
      confirmed: '',
    }));
  };

  const handleConfirmLocation = () => {
    const locErrors = {};
    if (!form.pickupAddress.trim()) {
      locErrors.pickupAddress = 'Pickup street address is required.';
    }
    if (!form.city.trim()) {
      locErrors.city = 'City is required.';
    }
    if (!form.pinCode.trim()) {
      locErrors.pinCode = 'PIN code is required.';
    }
    if (Object.keys(locErrors).length > 0) {
      setErrors((prev) => ({ ...prev, ...locErrors }));
      return;
    }
    const formatted = formatFullPickupAddress(form);
    setForm((prev) => ({ ...prev, pickupLocation: formatted }));
    setLocationConfirmed(true);
    setErrors((prev) => ({ ...prev, confirmed: '' }));
    showToast('Pickup location confirmed and preview updated.');
  };

  const validate = () => {
    const nextErrors = {};
    if (!form.title.trim()) nextErrors.title = 'Food name is required.';
    if (!form.quantityValue || Number(form.quantityValue) < 1) {
      nextErrors.quantityValue = 'Quantity must be at least 1.';
    }
    if (!form.quantityUnit.trim()) {
      nextErrors.quantityUnit = 'Select a quantity unit.';
    }
    if (!form.servings || Number(form.servings) < 1) {
      nextErrors.servings = 'Enter at least 1 estimated serving.';
    }
    if (!form.preparedAt) nextErrors.preparedAt = 'Preparation time is required.';
    if (!form.expiresAt) nextErrors.expiresAt = 'Collection deadline is required.';
    if (form.preparedAt && form.expiresAt) {
      const prepTime = new Date(form.preparedAt).getTime();
      const expTime = new Date(form.expiresAt).getTime();
      if (expTime <= prepTime) {
        nextErrors.expiresAt =
          'Safe collection deadline must be after food preparation time.';
      }
      if (!isEditing && expTime <= Date.now()) {
        nextErrors.expiresAt = 'Collection deadline must be in the future.';
      }
    }
    if (!form.pickupAddress.trim()) {
      nextErrors.pickupAddress = 'Pickup street address is required.';
    }
    if (!form.city.trim()) {
      nextErrors.city = 'City is required.';
    }
    if (!form.pinCode.trim()) {
      nextErrors.pinCode = 'PIN code is required.';
    }
    if (
      form.latitude === '' ||
      form.longitude === '' ||
      Number.isNaN(Number(form.latitude)) ||
      Number.isNaN(Number(form.longitude))
    ) {
      nextErrors.confirmed = 'Please pin valid latitude and longitude coordinates.';
    } else if (!locationConfirmed) {
      nextErrors.confirmed =
        'Please click "Confirm & Save Location" to verify the pickup preview before submitting.';
    }
    if (!form.description.trim() || form.description.trim().length < 10) {
      nextErrors.description =
        'Please add handling & packaging details (min. 10 characters).';
    }
    if (form.imageIds.length === 0 && !form.imageUrl) {
      nextErrors.images =
        'Please upload at least 1 food photograph for admin verification.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!validate()) {
      showToast('Please review the highlighted fields before submitting.', 'error');
      return;
    }

    const payload = {
      ...form,
      quantityValue: Number(form.quantityValue),
      pickupLocation: formatFullPickupAddress(form),
      preparedAt: new Date(form.preparedAt).toISOString(),
      expiresAt: new Date(form.expiresAt).toISOString(),
    };

    try {
      if (isEditing) {
        updateDonation(existingDonation.id, payload);
        showToast(
          existingDonation.status === 'rejected'
            ? 'Donation updated and resubmitted for admin review.'
            : 'Donation details updated.'
        );
        navigate(`/donor/donations/${existingDonation.id}`);
      } else {
        const created = createDonation(payload);
        showToast('Surplus food submitted for admin approval.');
        navigate(`/donor/donations/${created.id}`);
      }
    } catch (err) {
      showToast(err.message || 'Unable to save donation.', 'error');
    }
  };

  return (
    <DashboardLayout
      title={isEditing ? 'Edit Surplus Donation' : 'Create Food Donation'}
      subtitle={
        isEditing
          ? 'Update food details, photos, or pickup map coordinates.'
          : 'Submitted food enters admin verification before becoming visible to recipients.'
      }
      actions={
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="btn-secondary"
        >
          <ArrowLeft strokeWidth={1.75} className="h-4 w-4" />
          Back
        </button>
      }
    >
      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
        <div className="card-surface space-y-5 p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="don-title" className="block text-sm font-medium text-ink">
                Food Name
              </label>
              <input
                id="don-title"
                type="text"
                value={form.title}
                onChange={(e) => updateField('title', e.target.value)}
                placeholder="e.g. Vegetarian Rice & Lentil Meal Boxes"
                className="input-field mt-1.5"
              />
              {errors.title && (
                <p className="mt-1 text-xs font-medium text-[#9e2a23]">
                  {errors.title}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="don-cat" className="block text-sm font-medium text-ink">
                Food Category
              </label>
              <select
                id="don-cat"
                value={form.category}
                onChange={(e) => updateField('category', e.target.value)}
                className="input-field mt-1.5"
              >
                {FOOD_CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label htmlFor="don-qty" className="block text-sm font-medium text-ink">
                  Quantity
                </label>
                <input
                  id="don-qty"
                  type="number"
                  min="1"
                  value={form.quantityValue}
                  onChange={(e) => updateField('quantityValue', e.target.value)}
                  className="input-field mt-1.5"
                />
                {errors.quantityValue && (
                  <p className="mt-1 text-xs font-medium text-[#9e2a23]">
                    {errors.quantityValue}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="don-unit" className="block text-sm font-medium text-ink">
                  Unit
                </label>
                <select
                  id="don-unit"
                  value={form.quantityUnit}
                  onChange={(e) => updateField('quantityUnit', e.target.value)}
                  className="input-field mt-1.5"
                >
                  {QUANTITY_UNITS.map((unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="don-servings" className="block text-sm font-medium text-ink">
                  Servings
                </label>
                <input
                  id="don-servings"
                  type="number"
                  min="1"
                  value={form.servings}
                  onChange={(e) => updateField('servings', e.target.value)}
                  className="input-field mt-1.5"
                />
                {errors.servings && (
                  <p className="mt-1 text-xs font-medium text-[#9e2a23]">
                    {errors.servings}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="don-prep" className="block text-sm font-medium text-ink">
                Food Preparation Date &amp; Time
              </label>
              <p className="text-[11px] text-muted">When the food was cooked or packed</p>
              <input
                id="don-prep"
                type="datetime-local"
                value={form.preparedAt}
                onChange={(e) => updateField('preparedAt', e.target.value)}
                className="input-field mt-1.5"
              />
              {errors.preparedAt && (
                <p className="mt-1 text-xs font-medium text-[#9e2a23]">
                  {errors.preparedAt}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="don-exp" className="block text-sm font-medium text-ink">
                Expiry / Safe Collection Deadline
              </label>
              <p className="text-[11px] text-muted">Latest safe time for pickup</p>
              <input
                id="don-exp"
                type="datetime-local"
                value={form.expiresAt}
                onChange={(e) => updateField('expiresAt', e.target.value)}
                className="input-field mt-1.5"
              />
              {errors.expiresAt && (
                <p className="mt-1 text-xs font-medium text-[#9e2a23]">
                  {errors.expiresAt}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <LocationPickerMap
                value={{
                  pickupAddress: form.pickupAddress,
                  landmark: form.landmark,
                  city: form.city,
                  pinCode: form.pinCode,
                  latitude: form.latitude,
                  longitude: form.longitude,
                  pickupLocation: form.pickupLocation,
                }}
                onChange={handleLocationChange}
                confirmed={locationConfirmed}
                onConfirm={handleConfirmLocation}
                errors={errors}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="don-desc" className="block text-sm font-medium text-ink">
                Description &amp; Packaging Notes
              </label>
              <textarea
                id="don-desc"
                rows={4}
                value={form.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="Describe ingredients, allergens, storage temperature, and container type..."
                className="input-field mt-1.5 resize-none"
              />
              {errors.description && (
                <p className="mt-1 text-xs font-medium text-[#9e2a23]">
                  {errors.description}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <ImageUploadField
                imageIds={form.imageIds}
                onChangeIds={(nextIds) => {
                  updateField('imageIds', nextIds);
                  if (errors.images) {
                    setErrors((prev) => ({ ...prev, images: '' }));
                  }
                }}
                error={errors.images}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-border pt-5">
            <button
              type="button"
              onClick={() => navigate('/donor/donations')}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="btn-accent">
              {isEditing ? (
                <Save strokeWidth={1.75} className="h-4 w-4" />
              ) : (
                <Send strokeWidth={1.75} className="h-4 w-4" />
              )}
              {isEditing ? 'Save Changes' : 'Submit for Approval'}
            </button>
          </div>
        </div>
      </form>
    </DashboardLayout>
  );
}
