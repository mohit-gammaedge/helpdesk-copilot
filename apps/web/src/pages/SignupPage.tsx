// // import { useState } from 'react';
// // import { Link, Navigate, useNavigate } from 'react-router-dom';
// // import { useSignupMutation } from '../api/api';
// // import { AuthShell } from '../components/AuthShell';
// // import { homePath } from '../components/Layout';
// // import { apiError } from '../lib/apiError';
// // import { useAppSelector } from '../store/hooks';

// // export function SignupPage() {
// //   const user = useAppSelector((s) => s.auth.user);
// //   const navigate = useNavigate();
// //   const [signup, { isLoading }] = useSignupMutation();

// //   const [email, setEmail] = useState('');
// //   const [password, setPassword] = useState('');
// //   const [confirm, setConfirm] = useState('');
// //   const [error, setError] = useState<string | null>(null);

// //   // Already logged in hai toh signup page ka kaam nahi
// //   if (user) return <Navigate to={homePath(user.role)} replace />;

// //   const submit = async (e: React.FormEvent) => {
// //     e.preventDefault();
// //     setError(null);

// //     if (password.length < 8) return setError('Password must be at least 8 characters');
// //     if (password !== confirm) return setError('Passwords do not match');

// //     try {
// //       await signup({ email, password }).unwrap();
// //       // Tokens ignore: auto-login nahi. User ko login page par bhejo
// //       navigate('/login', { replace: true, state: { registered: true, email } });
// //     } catch (err) {
// //       setError(apiError(err, 'Could not create account'));
// //     }
// //   };

// //   return (
// //     <AuthShell subtitle="Create your account">
// //       <form onSubmit={submit} className="space-y-3">
// //         <div>
// //           <label className="mb-1 block text-sm font-medium text-gray-700">Email</label>
// //           <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
// //         </div>
// //         <div>
// //           <label className="mb-1 block text-sm font-medium text-gray-700">Password</label>
// //           <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
// //           <p className="mt-1 text-xs text-gray-500">At least 8 characters</p>
// //         </div>
// //         <div>
// //           <label className="mb-1 block text-sm font-medium text-gray-700">Confirm password</label>
// //           <input className="input" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
// //         </div>

// //         {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

// //         <button className="btn w-full" disabled={isLoading}>
// //           {isLoading ? 'Creating…' : 'Sign up'}
// //         </button>
// //       </form>
// //       <p className="mt-4 text-center text-sm text-gray-600">
// //         Already have an account?{' '}
// //         <Link to="/login" className="font-medium text-indigo-600 hover:underline">Login</Link>
// //       </p>
// //     </AuthShell>
// //   );
// // }

// import { useState } from 'react';
// import { Link, Navigate, useNavigate } from 'react-router-dom';
// import { useSignupMutation } from '../api/api';
// import { homePath } from '../components/Layout';
// import { apiError } from '../lib/apiError';
// import { useAppSelector } from '../store/hooks';

// export function SignupPage() {
//   const user = useAppSelector((s) => s.auth.user);
//   const navigate = useNavigate();
//   const [signup, { isLoading }] = useSignupMutation();

//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [confirm, setConfirm] = useState('');
//   const [error, setError] = useState<string | null>(null);

//   // Already logged in hai toh signup page ka kaam nahi
//   if (user) return <Navigate to={homePath(user.role)} replace />;

//   const submit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError(null);

//     if (password.length < 8) return setError('Password must be at least 8 characters');
//     if (password !== confirm) return setError('Passwords do not match');

//     try {
//       await signup({ email, password }).unwrap();
//       // Tokens ignore: auto-login nahi. User ko login page par bhejo
//       navigate('/login', { replace: true, state: { registered: true, email } });
//     } catch (err) {
//       setError(apiError(err, 'Could not create account'));
//     }
//   };

//   return (
//     <section className="bg-gray-50 dark:bg-gray-900">
//       <div className="mx-auto flex flex-col items-center justify-center px-6 py-8 md:h-screen lg:py-0">
//         <Link
//           to="/"
//           className="mb-6 flex items-center text-2xl font-semibold text-gray-900 dark:text-white"
//         >
//           {/* <img
//             className="mr-2 h-8 w-8"
//             src="https://flowbite.s3.amazonaws.com/blocks/marketing-ui/logo.svg"
//             alt="Helpdesk Copilot logo"
//           /> */}
//           Helpdesk Copilot
//         </Link>

//         <div className="w-full rounded-lg bg-white shadow dark:border dark:border-gray-700 dark:bg-gray-800 sm:max-w-md xl:p-0">
//           <div className="space-y-4 p-6 sm:p-8 md:space-y-6">
//             <h1 className="!text-[38px] text-start font-bold leading-tight tracking-tight text-gray-900 dark:text-white md:text-2xl">
//               Create your account
//             </h1>

//             <form onSubmit={submit} className="space-y-4 md:space-y-6">
//               <div>
//                 <label
//                   htmlFor="email"
//                   className="mb-2 block text-left text-sm font-medium text-gray-900 dark:text-white"
//                 >
//                   Email
//                 </label>
//                 <input
//                   id="email"
//                   type="email"
//                   value={email}
//                   onChange={(e) => setEmail(e.target.value)}
//                   required
//                   autoFocus
//                   placeholder="name@company.com"
//                   className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-600 focus:ring-primary-600 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
//                 />
//               </div>

//               <div>
//                 <label
//                   htmlFor="password"
//                   className="mb-2 block text-left text-sm font-medium text-gray-900 dark:text-white"
//                 >
//                   Password
//                 </label>
//                 <input
//                   id="password"
//                   type="password"
//                   value={password}
//                   onChange={(e) => setPassword(e.target.value)}
//                   required
//                   placeholder="••••••••"
//                   className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-600 focus:ring-primary-600 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
//                 />
//                 <p className="mt-1 text-left text-xs text-gray-500 dark:text-gray-400">
//                   At least 8 characters
//                 </p>
//               </div>

//               <div>
//                 <label
//                   htmlFor="confirm-password"
//                   className="mb-2 block text-left text-sm font-medium text-gray-900 dark:text-white"
//                 >
//                   Confirm password
//                 </label>
//                 <input
//                   id="confirm-password"
//                   type="password"
//                   value={confirm}
//                   onChange={(e) => setConfirm(e.target.value)}
//                   required
//                   placeholder="••••••••"
//                   className="block w-full rounded-lg border border-gray-300 bg-gray-50 p-2.5 text-sm text-gray-900 focus:border-primary-600 focus:ring-primary-600 dark:border-gray-600 dark:bg-gray-700 dark:text-white dark:placeholder-gray-400 dark:focus:border-blue-500 dark:focus:ring-blue-500"
//                 />
//               </div>

//               {error && (
//                 <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-900/30 dark:text-red-300">
//                   {error}
//                 </p>
//               )}

//               <button
//                 type="submit"
//                 disabled={isLoading}
//                 className="w-full rounded-lg bg-blue-600 px-5 py-2.5 text-center text-sm font-medium text-white hover:bg-primary-700 focus:outline-none focus:ring-4 focus:ring-primary-300 disabled:opacity-60 dark:bg-primary-600 dark:hover:bg-primary-700 dark:focus:ring-primary-800"
//               >
//                 {isLoading ? 'Creating…' : 'Sign up'}
//               </button>
//             </form>

//             <p className="text-center text-sm font-light text-gray-500 dark:text-gray-400">
//               Already have an account?{' '}
//               <Link
//                 to="/login"
//                 className="font-medium text-primary-600 hover:underline dark:text-primary-500"
//               >
//                 Login
//               </Link>
//             </p>
//           </div>
//         </div>
//       </div>
//     </section>
//   );
// }

import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useSignupMutation } from '../api/api';
import { homePath } from '../components/Layout';
import { AuthShell } from '../components/ui/AuthShell';
import { Field } from '../components/ui/Field';
import { PasswordInput } from '../components/ui/PasswordInput';
import { apiError } from '../lib/apiError';
import { useAppSelector } from '../store/hooks';

const schema = z
  .object({
    name: z.string().trim().min(1, 'Full name is required').min(2, 'Name must be at least 2 characters').max(60, 'Name must be 60 characters or less'),
    email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
    password: z
      .string()
      .min(1, 'Password is required')
      .min(8, 'Password must be at least 8 characters')
      .max(72, 'Password must be 72 characters or less')
      .regex(/[A-Za-z]/, 'Password must include at least one letter')
      .regex(/[0-9]/, 'Password must include at least one number'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((v) => v.password === v.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
type FormValues = z.infer<typeof schema>;

export function SignupPage() {
  const user = useAppSelector((s) => s.auth.user);
  const navigate = useNavigate();
  const [signup, { isLoading }] = useSignupMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
    mode: 'onTouched',
  });

  if (user) return <Navigate to={homePath(user.role)} replace />;

  const onSubmit = async ({ name, email, password }: FormValues) => {
    setServerError(null);
    try {
      await signup({ name, email, password }).unwrap();
      // Tokens ignore: auto-login nahi. User ko login page par bhejo
      navigate('/login', { replace: true, state: { registered: true, email } });
    } catch (err) {
      setServerError(apiError(err, 'Could not create account. Please try again.'));
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Sign up to submit and track your support tickets.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field label="Full name" error={errors.name?.message}>
          <input className="input" placeholder="John Doe" autoComplete="name" aria-invalid={!!errors.name} {...register('name')} />
        </Field>
        <Field label="Email" error={errors.email?.message}>
          <input className="input" type="email" placeholder="you@company.com" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />
        </Field>
        <Field label="Password" error={errors.password?.message} hint="At least 8 characters, with a letter and a number">
          <PasswordInput placeholder="Create a password" autoComplete="new-password" aria-invalid={!!errors.password} {...register('password')} />
        </Field>
        <Field label="Confirm password" error={errors.confirmPassword?.message}>
          <PasswordInput placeholder="Re-enter your password" autoComplete="new-password" aria-invalid={!!errors.confirmPassword} {...register('confirmPassword')} />
        </Field>

        {serverError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</p>}

        <button className="btn w-full" disabled={isLoading}>{isLoading ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-gray-600">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-brand-500 hover:underline">Sign in</Link>
      </p>
    </AuthShell>
  );
}