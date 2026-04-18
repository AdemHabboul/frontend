import React, { useState, useEffect } from 'react';
import profileService from '../../services/profileService';
import './ProfileManagement.css';

const ProfileManagement = () => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [email, setEmail] = useState('');
  const [profileExists, setProfileExists] = useState(false);

  useEffect(() => {
    loadUserProfile();
  }, []);

  const loadUserProfile = async () => {
    try {
      const userData = JSON.parse(localStorage.getItem('user'));
      if (!userData) {
        setError('Utilisateur non connecté');
        setLoading(false);
        return;
      }

      setUser(userData);
      setEmail(userData.email || '');

      // Vérifier si le profil existe (plus de validation d'email)
      try {
        const response = await profileService.checkProfileExists(userData.email);
        if (response.success) {
          setProfileExists(true);
          setSuccess('Profil trouvé et actif');
        } else {
          setProfileExists(false);
          setError('Vous n\'avez pas encore de profil. Créez-en un pour commencer.');
        }
      } catch (profileErr) {
        // Si le profil n'existe pas, permettre la création
        if (profileErr.message.includes('non trouvé') || profileErr.message.includes('not found') || profileErr.message.includes('NOT_FOUND')) {
          setProfileExists(false);
          setError('Vous n\'avez pas encore de profil. Créez-en un pour commencer.');
        } else {
          setError(profileErr.message);
          setProfileExists(true);
        }
      }
    } catch (err) {
      setError('Erreur lors du chargement du profil: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateProfile = async () => {
    try {
      setLoading(true);
      setError('');
      setSuccess('');

      // Utiliser l'email au lieu de l'ID pour créer le profil
      const response = await profileService.createProfile(null, user.email);
      setSuccess(response.message);
      
      // Recharger le statut du profil
      setTimeout(() => {
        loadUserProfile();
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="profile-management">
        <div className="loading-spinner">
          <div className="spinner"></div>
          <p>Chargement de votre profil...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-management">
      <div className="profile-header">
        <h2>Gestion du Profil</h2>
        <div className="user-info">
          <span className="user-name">{user?.name}</span>
          <span className="user-email">{user?.email}</span>
          <span className={`verification-status ${profileExists ? 'verified' : 'unverified'}`}>
            {profileExists ? '✓ Profil actif' : '✗ Aucun profil'}
          </span>
        </div>
      </div>

      {error && (
        <div className="alert alert-error">
          <span className="alert-icon">⚠️</span>
          <span className="alert-message">{error}</span>
          <button className="alert-close" onClick={() => setError('')}>
            ×
          </button>
        </div>
      )}

      {success && (
        <div className="alert alert-success">
          <span className="alert-icon">✅</span>
          <span className="alert-message">{success}</span>
          <button className="alert-close" onClick={() => setSuccess('')}>
            ×
          </button>
        </div>
      )}

      <div className="profile-content">
        {!profileExists ? (
          <div className="no-profile">
            <div className="profile-icon">👤</div>
            <h3>Créer votre profil</h3>
            <p>
              Vous n'avez pas encore de profil. Créez-en un pour accéder à toutes les fonctionnalités.
            </p>
            
            <div className="profile-actions">
              <button 
                className="btn btn-primary"
                onClick={handleCreateProfile}
                disabled={loading}
              >
                {loading ? 'Création...' : 'Créer un profil'}
              </button>
            </div>
          </div>
        ) : (
          <div className="profile-complete">
            <div className="success-icon">🎉</div>
            <h3>Profil actif</h3>
            <p>
              Votre profil est activé et vous pouvez utiliser toutes les fonctionnalités de la plateforme.
            </p>
            
            <div className="profile-stats">
              <div className="stat-item">
                <span className="stat-label">Statut</span>
                <span className="stat-value">Actif</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Email</span>
                <span className="stat-value">{email}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Accès</span>
                <span className="stat-value">Complet</span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProfileManagement;
