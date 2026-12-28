import React from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { clientService } from '../../services/clientService';
import { toast } from 'sonner';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import PhoneInput from './PhoneInput';
import FormError from './FormError';
import FormLabel from './FormLabel';
import { isValidIndianMobile } from '../../utils/formValidation';

const clientSchema = z.object({
  company: z.string().trim().min(1, "Company name is required"),
  contact: z.string().trim().min(1, "Primary contact name is required"),
  email: z.string().trim().email("Invalid email address").or(z.literal('')).optional(),
  phone: z.string().optional().refine((value) => !value || isValidIndianMobile(value), "Enter a valid 10-digit mobile number."),
  industry: z.string().optional(),
});

export default function ClientForm({ onSuccess, onCancel }) {
  const queryClient = useQueryClient();
  
  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(clientSchema),
  });

  const mutation = useMutation({
    mutationFn: clientService.createClient,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast.success('Client created successfully');
      if (onSuccess) onSuccess();
    },
    onError: () => {
      toast.error('Failed to create client');
    }
  });

  const onSubmit = (data) => {
    mutation.mutate(data);
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <FormLabel required className="block text-sm font-medium text-text mb-1">Company Name</FormLabel>
        <Input required {...register('company')} aria-invalid={Boolean(errors.company)} placeholder="Company name" />
        <FormError>{errors.company?.message}</FormError>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <FormLabel required className="block text-sm font-medium text-text mb-1">Primary Contact</FormLabel>
          <Input required {...register('contact')} aria-invalid={Boolean(errors.contact)} placeholder="Primary contact" />
          <FormError>{errors.contact?.message}</FormError>
        </div>
        <div>
          <label className="block text-sm font-medium text-text mb-1">Email</label>
          <Input type="email" {...register('email')} aria-invalid={Boolean(errors.email)} placeholder="name@example.com" />
          <FormError>{errors.email?.message}</FormError>
        </div>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-text mb-1">Phone</label>
          <PhoneInput {...register('phone')} error={errors.phone?.message} placeholder="9876543210" />
        </div>
        <div>
          <label className="block text-sm font-medium text-text mb-1">Industry</label>
          <Input {...register('industry')} placeholder="Technology" />
        </div>
      </div>

      <div className="flex justify-end space-x-3 pt-4 border-t border-border">
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} disabled={mutation.isPending}>
            Cancel
          </Button>
        )}
        <Button type="submit" disabled={mutation.isPending}>
          {mutation.isPending ? 'Saving...' : 'Save Client'}
        </Button>
      </div>
    </form>
  );
}
