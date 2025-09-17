import React from 'react';
import { Link } from 'react-router-dom';

const ForgotPasswordPage = () => {
  return (
    <div className="flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-xl">
        <h2 className="text-3xl font-bold text-center text-gray-900">
          Reset Password
        </h2>
        <p className="text-center text-sm text-gray-600">
          Password reset functionality is not implemented in this demo.
        </p>
        <div className="text-center">
            <Link to="/login" className="font-medium text-indigo-600 hover:text-indigo-500">
                Back to Login
            </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;