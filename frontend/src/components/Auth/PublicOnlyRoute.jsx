import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

const PublicOnlyRoute = ({ children }) => {
  const { hydrated, accessToken, user } = useSelector((s) => s.auth);

  if (!hydrated) return null; // brief tick — avoid flashing the login screen for already-logged-in users

  if (accessToken && user) {
    return <Navigate to="/dashboard/library" replace />;
  }
  return children;
};

export default PublicOnlyRoute;
