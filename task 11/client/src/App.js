import React, { useState, useEffect, createContext, useContext } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import axios from 'axios';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import CreatePost from './pages/CreatePost';
import EditPost from './pages/EditPost';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import Profile from './pages/Profile';
import NotFound from './pages/NotFound';
import Loading from './components/Loading';
import Alert from './components/Alert';
import './App.css';

// API base URL
const API_BASE_URL = process.env.NODE_ENV === 'production'
  ? '' // Use relative URLs in production
  : 'http://localhost:5000/api';

// Axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Handle token expiration
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Context for global state management
export const AppContext = createContext();

export const useApp = () => useContext(AppContext);

function App() {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [token, setToken] = useState(() => localStorage.getItem('token'));

  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);

  const navigate = useNavigate();

  // Show alert message
  const showAlert = (message, type = 'info', duration = 5000) => {
    setAlert({ message, type });
    setTimeout(() => setAlert(null), duration);
  };

  // Authentication functions
  const login = async (credentials) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/login', credentials);

      const { user, token } = response.data.data;
      setUser(user);
      setToken(token);

      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);

      showAlert('Login successful!', 'success');
      navigate('/dashboard');
    } catch (error) {
      const message = error.response?.data?.message || 'Login failed';
      showAlert(message, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const register = async (userData) => {
    try {
      setLoading(true);
      const response = await api.post('/auth/register', userData);

      const { user, token } = response.data.data;
      setUser(user);
      setToken(token);

      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('token', token);

      showAlert('Registration successful!', 'success');
      navigate('/dashboard');
    } catch (error) {
      const message = error.response?.data?.message || 'Registration failed';
      showAlert(message, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    showAlert('Logged out successfully', 'info');
    navigate('/');
  };

  const updateProfile = async (profileData) => {
    try {
      setLoading(true);
      const response = await api.put('/auth/profile', profileData);

      const updatedUser = response.data.data;
      setUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      showAlert('Profile updated successfully!', 'success');
    } catch (error) {
      const message = error.response?.data?.message || 'Profile update failed';
      showAlert(message, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // Blog functions
  const getPosts = async (params = {}) => {
    try {
      const response = await api.get('/blog/posts', { params });
      return response.data;
    } catch (error) {
      console.error('Error fetching posts:', error);
      throw error;
    }
  };

  const getPost = async (id) => {
    try {
      const response = await api.get(`/blog/posts/${id}`);
      return response.data;
    } catch (error) {
      console.error('Error fetching post:', error);
      throw error;
    }
  };

  const createPost = async (postData) => {
    try {
      setLoading(true);
      const response = await api.post('/blog/posts', postData);
      showAlert('Post created successfully!', 'success');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to create post';
      showAlert(message, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updatePost = async (id, postData) => {
    try {
      setLoading(true);
      const response = await api.put(`/blog/posts/${id}`, postData);
      showAlert('Post updated successfully!', 'success');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to update post';
      showAlert(message, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const deletePost = async (id) => {
    try {
      setLoading(true);
      await api.delete(`/blog/posts/${id}`);
      showAlert('Post deleted successfully!', 'success');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete post';
      showAlert(message, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const addComment = async (postId, content) => {
    try {
      const response = await api.post(`/blog/posts/${postId}/comments`, { content });
      showAlert('Comment added successfully!', 'success');
      return response.data;
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to add comment';
      showAlert(message, 'error');
      throw error;
    }
  };

  const deleteComment = async (postId, commentId) => {
    try {
      await api.delete(`/blog/posts/${postId}/comments/${commentId}`);
      showAlert('Comment deleted successfully!', 'success');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to delete comment';
      showAlert(message, 'error');
      throw error;
    }
  };

  // Check authentication on app load
  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const response = await api.get('/auth/profile');
          setUser(response.data.data);
          setToken(storedToken);
        } catch (error) {
          // Token is invalid, clear storage
          localStorage.removeItem('user');
          localStorage.removeItem('token');
          setUser(null);
          setToken(null);
        }
      }
    };

    checkAuth();
  }, []);

  const contextValue = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    updateProfile,
    getPosts,
    getPost,
    createPost,
    updatePost,
    deletePost,
    addComment,
    deleteComment,
    showAlert
  };

  return (
    <AppContext.Provider value={contextValue}>
      <div className="App">
        <Header />
        <main className="main-content">
          {alert && (
            <Alert
              message={alert.message}
              type={alert.type}
              onClose={() => setAlert(null)}
            />
          )}
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:id" element={<BlogPost />} />
            <Route
              path="/create-post"
              element={user ? <CreatePost /> : <Navigate to="/login" />}
            />
            <Route
              path="/edit-post/:id"
              element={user ? <EditPost /> : <Navigate to="/login" />}
            />
            <Route
              path="/dashboard"
              element={user ? <Dashboard /> : <Navigate to="/login" />}
            />
            <Route
              path="/profile"
              element={user ? <Profile /> : <Navigate to="/login" />}
            />
            <Route
              path="/login"
              element={user ? <Navigate to="/dashboard" /> : <Login />}
            />
            <Route
              path="/register"
              element={user ? <Navigate to="/dashboard" /> : <Register />}
            />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        {loading && <Loading />}
      </div>
    </AppContext.Provider>
  );
}

export default App;
