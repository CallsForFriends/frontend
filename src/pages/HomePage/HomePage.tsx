import {useEffect, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useAuthStore} from '@/store/authStore';
import {usersApi} from '@/api/users';
import type {UserInfo} from '@/types/api';
import {UserCard} from '@/components/UserCard/UserCard';
import {SearchBar} from '@/components/SearchBar/SearchBar';
import {useCall} from '@/hooks/useCall';
import {useOnlineUsers} from '@/hooks/useOnlineUsers';
import {IncomingCall} from '@/components/VideoCall/IncomingCall';
import {performLogout} from '@/utils/auth';
import './HomePage.css';

export const HomePage = () => {
  const navigate = useNavigate();
  const { currentUser, clearAuth } = useAuthStore();
  const { state: callState, answerCall, rejectCall, initiateCall } = useCall();
  const { isUserOnline } = useOnlineUsers();

  const [favourites, setFavourites] = useState<UserInfo[]>([]);
  const [groupMembers, setGroupMembers] = useState<UserInfo[]>([]);
  const [searchResults, setSearchResults] = useState<UserInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [groupLoading, setGroupLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSearched, setHasSearched] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [totalResults, setTotalResults] = useState(0);
  const [currentOffset, setCurrentOffset] = useState(0);
  const RESULTS_PER_PAGE = 20;

  // Load favourites when user is available
  useEffect(() => {
    if (currentUser) {
      loadFavourites();
    }
  }, [currentUser?.userId]);

  // Load group members when user and group are available
  useEffect(() => {
    if (currentUser?.group) {
      loadGroupMembers();
    }
  }, [currentUser?.userId, currentUser?.group]);

  const loadFavourites = async () => {
    try {
      const { users } = await usersApi.getFavourites();
      setFavourites(users);
    } catch (err: any) {
      console.error('Failed to load favourites:', err);
      if (err.response?.status !== 401 && err.response?.status !== 403) {
        setError('Не удалось загрузить избранных пользователей');
      }
    }
  };

  const loadGroupMembers = async () => {
    if (!currentUser?.group) {
      console.log('⏭️ Пропускаем загрузку группы: пользователь или группа не определены');
      return;
    }

    setGroupLoading(true);
    try {
      console.log(`📥 Загружаем членов группы: ${currentUser.group}`);
      const response = await usersApi.searchUsers(currentUser.group, 100, 0);
      const members = response.content.filter(u => u.userId !== currentUser.userId);
      setGroupMembers(members);
      console.log(`✅ Загружено ${members.length} членов группы`);
    } catch (err: any) {
      console.error('Failed to load group members:', err);
      // 401/403 handled by interceptor
      if (err.response?.status !== 401 && err.response?.status !== 403) {
        console.warn('Could not load group members');
      }
    } finally {
      setGroupLoading(false);
    }
  };

  const handleSearch = async (query: string) => {
    setLoading(true);
    setError('');
    setHasSearched(true);
    setSearchQuery(query);
    setCurrentOffset(0);

    try {
      const response = await usersApi.searchUsers(query, RESULTS_PER_PAGE, 0);
      setSearchResults(response.content);
      setTotalResults(response.total);
      setCurrentOffset(RESULTS_PER_PAGE);
    } catch (err: any) {
      console.error('Search failed:', err);
      // 401/403 handled by interceptor
      if (err.response?.status !== 401 && err.response?.status !== 403) {
        setError('Ошибка поиска. Попробуйте еще раз.');
      }
      setSearchResults([]);
      setTotalResults(0);
    } finally {
      setLoading(false);
    }
  };

  const loadMoreResults = async () => {
    if (!searchQuery || loading) return;

    setLoading(true);
    setError('');

    try {
      const response = await usersApi.searchUsers(searchQuery, RESULTS_PER_PAGE, currentOffset);
      setSearchResults(prev => [...prev, ...response.content]);
      setCurrentOffset(prev => prev + RESULTS_PER_PAGE);
    } catch (err: any) {
      console.error('Load more failed:', err);
      // 401/403 handled by interceptor
      if (err.response?.status !== 401 && err.response?.status !== 403) {
        setError('Ошибка загрузки. Попробуйте еще раз.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleCall = async (userId: number) => {
    const user = [...favourites, ...groupMembers, ...searchResults].find(u => u.userId === userId);
    const success = await initiateCall(userId, user?.fullName);
    
    // Only navigate if call was successfully initiated
    if (success) {
      navigate('/call');
    }
  };

  const handleToggleFavourite = async (userId: number) => {
    try {
      const isFav = favourites.some(u => u.userId === userId);
      
      if (isFav) {
        await usersApi.removeFavourite(userId);
      } else {
        await usersApi.addFavourite(userId);
      }
      
      await loadFavourites();
    } catch (err: any) {
      console.error('Failed to toggle favourite:', err);
      // 401/403 handled by interceptor
      if (err.response?.status !== 401 && err.response?.status !== 403) {
        alert('Не удалось обновить избранное. Попробуйте еще раз.');
      }
    }
  };

  const handleLogout = () => {
    // Perform full logout
    performLogout();
    
    // Clear auth state
    clearAuth();
    
    // Redirect to login
    navigate('/login');
  };

  return (
    <div className="home-page">
      {/* Incoming call modal */}
      {callState === 'incoming' && (
        <IncomingCall
          callerName="Пользователь"
          callerId={1}
          onAccept={() => {
            answerCall();
            navigate('/call');
          }}
          onReject={rejectCall}
        />
      )}

      {/* Header */}
      <header className="home-header">
        <div className="container">
          <div className="header-content">
            <h1 className="header-logo">ItmoCalls</h1>
            <div className="header-user">
              <div className="user-avatar-small">
                {currentUser?.photoUrl ? (
                  <img src={currentUser.photoUrl} alt={currentUser.fullName} />
                ) : (
                  <div className="avatar-placeholder-small">
                    {currentUser?.fullName?.charAt(0) || '?'}
                  </div>
                )}
              </div>
              <div className="user-info-small">
                <span className="user-name-small">{currentUser?.fullName}</span>
                {currentUser?.group && (
                  <span className="user-group-small">{currentUser.group}</span>
                )}
              </div>
              <button className="btn btn-secondary btn-sm" onClick={handleLogout}>
                Выход
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="home-main">
        <div className="container">
          {/* Search */}
          <section className="search-section">
            <SearchBar
              onSearch={handleSearch}
              placeholder="Поиск по ID, группе или ФИО..."
            />
          </section>

          {/* Search Results */}
          {hasSearched && (
            <section className="section">
              <div className="section-header">
                <h2 className="section-title">Результаты поиска</h2>
                {totalResults > 0 && (
                  <span className="results-count">
                    Показано {searchResults.length} из {totalResults}
                  </span>
                )}
              </div>
              
              {loading && searchResults.length === 0 && (
                <div className="loading-container">
                  <div className="spinner" />
                </div>
              )}

              {!loading && error && searchResults.length === 0 && (
                <div className="error-message">{error}</div>
              )}

              {!loading && !error && searchResults.length === 0 && (
                <p className="empty-message">
                  Пользователи не найдены. Попробуйте другой запрос.
                </p>
              )}

              {searchResults.length > 0 && (
                <>
                  <div className="users-grid">
                    {searchResults.map(user => (
                      <UserCard
                        key={user.userId}
                        user={user}
                        isOnline={isUserOnline(user.userId)}
                        isFavourite={favourites.some(f => f.userId === user.userId)}
                        onCall={handleCall}
                        onToggleFavourite={handleToggleFavourite}
                      />
                    ))}
                  </div>

                  {/* Load More Button */}
                  {searchResults.length < totalResults && (
                    <div className="load-more-container">
                      <button
                        className="btn btn-primary"
                        onClick={loadMoreResults}
                        disabled={loading}
                      >
                        {loading ? 'Загрузка...' : 'Показать ещё'}
                      </button>
                    </div>
                  )}

                  {error && searchResults.length > 0 && (
                    <div className="error-message">{error}</div>
                  )}
                </>
              )}
            </section>
          )}

          {/* Group Members */}
          {currentUser?.group && (
            <section className="section">
              <div className="section-header">
                <h2 className="section-title">👥 Моя группа ({currentUser.group})</h2>
                {groupMembers.length > 0 && (
                  <span className="results-count">
                    {groupMembers.length} {groupMembers.length === 1 ? 'студент' : 'студентов'}
                  </span>
                )}
              </div>

              {groupLoading && (
                <div className="loading-container">
                  <div className="spinner" />
                </div>
              )}

              {!groupLoading && groupMembers.length === 0 && (
                <p className="empty-message">
                  Участники группы не найдены.
                </p>
              )}

              {!groupLoading && groupMembers.length > 0 && (
                <div className="users-grid">
                  {groupMembers.map(user => (
                    <UserCard
                      key={user.userId}
                      user={user}
                      isOnline={isUserOnline(user.userId)}
                      isFavourite={favourites.some(f => f.userId === user.userId)}
                      onCall={handleCall}
                      onToggleFavourite={handleToggleFavourite}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {/* Favourites */}
          <section className="section">
            <h2 className="section-title">⭐ Избранные</h2>
            
            {error && !hasSearched && (
              <div className="error-message">{error}</div>
            )}
            
            {favourites.length === 0 ? (
              <p className="empty-message">
                Нет избранных контактов. Добавьте контакты через поиск.
              </p>
            ) : (
              <div className="users-grid">
                {favourites.map(user => (
                  <UserCard
                    key={user.userId}
                    user={user}
                    isOnline={isUserOnline(user.userId)}
                    isFavourite={true}
                    onCall={handleCall}
                    onToggleFavourite={handleToggleFavourite}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
};

