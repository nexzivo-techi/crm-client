import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Mail, Lock } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Button } from '../../components/ui/Button';
import api from '../../services/api';

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

export default function Login() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(loginSchema)
  });

  const onSubmit = async (data) => {
    try {
      const response = await api.post('/auth/login', data);
      if (response.success && response.data.token) {
        localStorage.setItem('token', response.data.token);
        navigate('/dashboard');
      } else {
        alert(response.message || 'Login failed');
      }
    } catch (error) {
      console.error('Login error:', error);
      alert(error.response?.data?.message || 'Invalid credentials or server error');
    }
  };

  return (
    <Card className="relative overflow-hidden w-full bg-white border border-[#E5EAF1] rounded-[16px] shadow-[0_24px_60px_rgba(4,12,28,0.55)]">
      {/* Subtle top-right decorative corner tint */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-[#EEF3FA]"
      />

      <CardHeader className="relative z-10 px-8 pt-8 pb-5">
        <CardTitle className="text-[30px] font-bold leading-tight tracking-tight text-[#111C2E]">
          Sign in
        </CardTitle>
        <CardDescription className="text-[14px] font-normal text-[#64748B] mt-1">
          Enter your credentials to access your workspace
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)} className="relative z-10">
        <CardContent className="px-8 space-y-5">
          <div className="space-y-2">
            <label className="block text-[12px] font-semibold uppercase tracking-wider text-[#111C2E]">
              Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
              <Input
                type="email"
                placeholder="name@nexzivo.com"
                {...register('email')}
                className={`h-11 pl-10 bg-[#F1F5FB] border-[#DCE5F0] text-[#111C2E] text-[14px] font-normal rounded-[8px] placeholder:text-[#64748B] focus-visible:border-[#2864EB] focus-visible:ring-[#2864EB]/20 focus-visible:bg-white transition-all duration-150 ${
                  errors.email ? "border-danger" : ""
                }`}
              />
            </div>
            {errors.email && <p className="text-[13px] text-danger">{errors.email.message}</p>}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[12px] font-semibold uppercase tracking-wider text-[#111C2E]">
                Password
              </label>
              <a
                href="#"
                className="text-[13px] font-medium text-[#2864EB] hover:text-[#1D4FD1] hover:underline transition-colors duration-150"
              >
                Forgot password?
              </a>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
              <Input
                type="password"
                placeholder="••••••••"
                {...register('password')}
                className={`h-11 pl-10 bg-[#F1F5FB] border-[#DCE5F0] text-[#111C2E] text-[14px] font-normal rounded-[8px] placeholder:text-[#64748B] focus-visible:border-[#2864EB] focus-visible:ring-[#2864EB]/20 focus-visible:bg-white transition-all duration-150 ${
                  errors.password ? "border-danger" : ""
                }`}
              />
            </div>
            {errors.password && <p className="text-[13px] text-danger">{errors.password.message}</p>}
          </div>
        </CardContent>

        <CardFooter className="px-8 pb-8 pt-2">
          <Button
            type="submit"
            className="w-full h-11 bg-[#2864EB] hover:bg-[#1D4FD1] text-white text-[14px] font-semibold rounded-[8px] shadow-xs transition-colors duration-150"
            isLoading={isSubmitting}
          >
            Sign In
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
