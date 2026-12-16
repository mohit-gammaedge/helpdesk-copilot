// // import { useState } from 'react';
// // import { Navigate, useNavigate } from 'react-router-dom';
// // import { useLoginMutation, useSignupMutation } from '../api/api';
// // import { homePath } from '../components/Layout';
// // import { setCredentials } from '../store/authSlice';
// // import { useAppDispatch, useAppSelector } from '../store/hooks';

// // export function LoginPage() {
// //   const user = useAppSelector((s) => s.auth.user);
// //   const dispatch = useAppDispatch();
// //   const navigate = useNavigate();
// //   const [mode, setMode] = useState<'login' | 'signup'>('login');
// //   const [email, setEmail] = useState('');
// //   const [password, setPassword] = useState('');
// //   const [login, { isLoading: l1, error: e1 }] = useLoginMutation();
// //   const [signup, { isLoading: l2, error: e2 }] = useSignupMutation();

// //   if (user) return <Navigate to={homePath(user.role)} replace />;

// //   const submit = async (e: React.FormEvent) => {
// //     e.preventDefault();
// //     try {
// //       const res = await (mode === 'login' ? login : signup)({ email, password }).unwrap();
// //       dispatch(setCredentials(res));
// //       navigate(homePath(res.user.role));
// //     } catch { /* error neeche dikhega */ }
// //   };

// //   const error = (mode === 'login' ? e1 : e2) as { data?: { error?: { message?: string } } } | undefined;

// //   return (
// //     <form onSubmit={submit} style={{ maxWidth: 320, margin: '80px auto', display: 'grid', gap: 8, fontFamily: 'system-ui' }}>
// //       <h2>{mode === 'login' ? 'Login' : 'Sign up'}</h2>
// //       <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
// //       <input type="password" placeholder="Password (min 8)" value={password} onChange={(e) => setPassword(e.target.value)} required />
// //       <button disabled={l1 || l2}>{mode === 'login' ? 'Login' : 'Create account'}</button>
// //       {error && <p style={{ color: 'crimson' }}>{error.data?.error?.message ?? 'Something went wrong'}</p>}
// //       <button type="button" onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
// //         {mode === 'login' ? 'New here? Sign up' : 'Have an account? Login'}
// //       </button>
// //     </form>
// //   );
// // }

// // import { useState } from 'react';
// // import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
// // import { useLoginMutation } from '../api/api';
// // import { AuthShell } from '../components/AuthShell';
// // import { homePath } from '../components/Layout';
// // import { apiError } from '../lib/apiError';
// // import { setCredentials } from '../store/authSlice';
// // import { useAppDispatch, useAppSelector } from '../store/hooks';

// // export function LoginPage() {
// //   const user = useAppSelector((s) => s.auth.user);
// //   const dispatch = useAppDispatch();
// //   const navigate = useNavigate();
// //   const location = useLocation();
// //   const [login, { isLoading }] = useLoginMutation();

// //   // Signup se aaye ho toh state mein registered + email hoti hai
// //   const fromSignup = location.state as { registered?: boolean; email?: string } | null;

// //   const [email, setEmail] = useState(fromSignup?.email ?? '');
// //   const [password, setPassword] = useState('');
// //   const [error, setError] = useState<string | null>(null);

// //   if (user) return <Navigate to={homePath(user.role)} replace />;

// //   const submit = async (e: React.FormEvent) => {
// //     e.preventDefault();
// //     setError(null);
// //     try {
// //       const res = await login({ email, password }).unwrap();
// //       dispatch(setCredentials(res));
// //       navigate(homePath(res.user.role), { replace: true }); // role ke hisaab se page
// //     } catch (err) {
// //       setError(apiError(err, 'Login failed'));
// //     }
// //   };

// //   return (
// //     <AuthShell subtitle="Sign in to continue">
// //       {fromSignup?.registered && (
// //         <p className="mb-3 rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">
// //           Account created. Please login.
// //         </p>
// //       )}
// //       <form onSubmit={submit} className="space-y-3">
// //         <div className='pt-2 pb-1'>
// //           <label className="mb-1 block text-sm font-medium text-gray-700 text-start">Email</label>
// //           <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus={!fromSignup?.email} />
// //         </div>
// //         <div className='pt-2 pb-1'>
// //           <label className="mb-1 block text-sm font-medium text-gray-700 text-start">Password</label>
// //           <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required autoFocus={!!fromSignup?.email} />
// //         </div>

// //         {error && <p className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

// //         <button className="btn w-full" disabled={isLoading}>
// //           {isLoading ? 'Signing in…' : 'Login'}
// //         </button>
// //       </form>
// //       <p className="mt-4 text-center text-sm text-gray-600 pt-2">
// //         New here?{' '}
// //         <Link to="/signup" className="font-medium text-indigo-600 hover:underline">Create an account</Link>
// //       </p>
// //     </AuthShell>
// //   );
// // }

// import { useState } from 'react';
// import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
// import { useLoginMutation } from '../api/api';
// import { homePath } from '../components/Layout';
// import { apiError } from '../lib/apiError';
// import { setCredentials } from '../store/authSlice';
// import { useAppDispatch, useAppSelector } from '../store/hooks';

// export function LoginPage() {
//   const user = useAppSelector((s) => s.auth.user);
//   const dispatch = useAppDispatch();
//   const navigate = useNavigate();
//   const location = useLocation();
//   const [login, { isLoading }] = useLoginMutation();

//   // Signup se aaye ho toh state mein registered + email hoti hai
//   const fromSignup = location.state as { registered?: boolean; email?: string } | null;

//   const [email, setEmail] = useState(fromSignup?.email ?? '');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState<string | null>(null);

//   if (user) return <Navigate to={homePath(user.role)} replace />;

//   const submit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError(null);
//     try {
//       const res = await login({ email, password }).unwrap();
//       dispatch(setCredentials(res));
//       navigate(homePath(res.user.role), { replace: true }); // role ke hisaab se page
//     } catch (err) {
//       setError(apiError(err, 'Login failed'));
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
//             <h1 className="!text-[38px] font-bold leading-tight tracking-tight text-gray-900 dark:text-white text-start">
//               Sign in to continue
//             </h1>

//             {fromSignup?.registered && (
//               <p className="rounded-lg bg-green-50 px-3 py-2 text-sm text-green-700 dark:bg-green-900/30 dark:text-green-300">
//                 Account created. Please login.
//               </p>
//             )}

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
//                   autoFocus={!fromSignup?.email}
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
//                   autoFocus={!!fromSignup?.email}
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
//                 {isLoading ? 'Signing in…' : 'Login'}
//               </button>
//             </form>

//             <p className="text-center text-sm font-light text-gray-500 dark:text-gray-400">
//               New here?{' '}
//               <Link
//                 to="/signup"
//                 className="font-medium text-primary-600 hover:underline dark:text-primary-500"
//               >
//                 Create an account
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
import toast from 'react-hot-toast';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { useLoginMutation } from '../api/api';
import { homePath } from '../components/Layout';
import { AuthShell } from '../components/ui/AuthShell';
import { Field } from '../components/ui/Field';
import { PasswordInput } from '../components/ui/PasswordInput';
import { apiError } from '../lib/apiError';
import { displayName } from '../lib/format';
import { setCredentials } from '../store/authSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';

const schema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});
type FormValues = z.infer<typeof schema>;

export function LoginPage() {
  const user = useAppSelector((s) => s.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [login, { isLoading }] = useLoginMutation();
  const [serverError, setServerError] = useState<string | null>(null);

  // Signup se aaye ho toh state mein registered + email hota hai
  const fromSignup = location.state as { registered?: boolean; email?: string } | null;

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: fromSignup?.email ?? '', password: '' },
    mode: 'onTouched',
  });

  if (user) return <Navigate to={homePath(user.role)} replace />;

  const onSubmit = async (values: FormValues) => {
    setServerError(null);
    try {
      const res = await login(values).unwrap();
      dispatch(setCredentials(res));
      toast.success(`Welcome back, ${displayName(res.user)}`);
      navigate(homePath(res.user.role), { replace: true });
    } catch (err) {
      setServerError(apiError(err, 'Login failed. Please try again.'));
    }
  };

  return (
    <AuthShell title="Sign in" subtitle="Enter your email and password to continue.">
      {fromSignup?.registered && (
        <p className="mb-5 rounded-lg bg-green-50 px-4 py-3 text-sm text-green-700">
          Account created successfully. Please login.
        </p>
      )}
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field label="Email" error={errors.email?.message}>
          <input className="input" type="email" placeholder="you@company.com" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />
        </Field>
        <Field label="Password" error={errors.password?.message}>
          <PasswordInput placeholder="Enter your password" autoComplete="current-password" aria-invalid={!!errors.password} {...register('password')} />
        </Field>

        {serverError && <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{serverError}</p>}

        <button className="btn w-full" disabled={isLoading}>{isLoading ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="mt-6 text-center text-sm text-gray-600">
        Don't have an account?{' '}
        <Link to="/signup" className="font-medium text-brand-500 hover:underline">Sign up</Link>
      </p>
    </AuthShell>
  );
}