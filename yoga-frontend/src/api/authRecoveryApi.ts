import axiosClient from "./axiosClient";

export const authRecoveryApi = {
  guiXacThucEmail: async (email: string): Promise<{ message: string }> => {
    const res = await axiosClient.post<{ message: string }>(
      "/auth/gui-xac-thuc-email",
      { email },
    );
    return res.data;
  },

  xacThucEmail: async (token: string): Promise<{ message: string }> => {
    const res = await axiosClient.get<{ message: string }>(
      "/auth/xac-thuc-email",
      { params: { token } },
    );
    return res.data;
  },

  quenMatKhau: async (email: string): Promise<{ message: string }> => {
    const res = await axiosClient.post<{ message: string }>(
      "/auth/quen-mat-khau",
      { email },
    );
    return res.data;
  },

  datLaiMatKhau: async (payload: {
    token: string;
    matKhauMoi: string;
  }): Promise<{ message: string }> => {
    const res = await axiosClient.post<{ message: string }>(
      "/auth/dat-lai-mat-khau",
      payload,
    );
    return res.data;
  },
};
