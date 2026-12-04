// src/lib/toast.ts

import toast from "react-hot-toast";

export const t = {
  success: (msg: string) => toast.success(msg),
  error: (msg: string) => toast.error(msg),
  loading: (msg: string) => toast.loading(msg),
  promise: <T>(
    promise: Promise<T>,
    msgs: { loading: string; success: string; error: string }
  ) => toast.promise(promise, msgs),
  dismiss: (id?: string) => toast.dismiss(id),
};