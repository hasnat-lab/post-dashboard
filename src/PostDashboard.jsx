import React, { useEffect, useState } from 'react';
import './PostDashboard.css';

const API_URL = 'https://jsonplaceholder.typicode.com/posts';

const PostDashboard = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastDeletedPostId, setLastDeletedPostId] = useState(null);
  const [editingPost, setEditingPost] = useState(null);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [saving, setSaving] = useState(false);
  const [deletingPostId, setDeletingPostId] = useState(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch(API_URL);
        if (!response.ok) {
          throw new Error('পোস্টগুলো লোড করা যায়নি। আবার চেষ্টা করুন।');
        }
        const data = await response.json();
        setPosts(data);
      } catch (err) {
        setError(err.message || 'পোস্টগুলো লোড করা যায়নি।');
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, []);

  const resetForm = () => {
    setEditingPost(null);
    setTitle('');
    setBody('');
    setError('');
  };

  const startEditing = (post) => {
    setEditingPost(post);
    setTitle(post.title);
    setBody(post.body);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const postContent = {
      title: title.trim(),
      body: body.trim(),
      userId: editingPost?.userId ?? 1,
    };

    if (!postContent.title || !postContent.body) {
      setError('টাইটেল ও পোস্টের বিবরণ পূরণ করুন।');
      return;
    }

    setSaving(true);
    setError('');

    try {
      const response = await fetch(
        editingPost ? `${API_URL}/${editingPost.id}` : API_URL,
        {
          method: editingPost ? 'PUT' : 'POST',
          headers: {
            'Content-Type': 'application/json; charset=UTF-8',
          },
          body: JSON.stringify(
            editingPost
              ? { ...postContent, id: editingPost.id }
              : postContent
          ),
        }
      );

      if (!response.ok) {
        throw new Error(
          editingPost
            ? 'পোস্ট আপডেট করা যায়নি। আবার চেষ্টা করুন।'
            : 'পোস্ট প্রকাশ করা যায়নি। আবার চেষ্টা করুন।'
        );
      }

      const savedPost = await response.json();
      if (!Number.isInteger(savedPost.id)) {
        throw new Error('সার্ভার থেকে পোস্টের সঠিক ID পাওয়া যায়নি।');
      }

      if (editingPost) {
        setPosts((currentPosts) =>
          currentPosts.map((post) =>
            post.id === editingPost.id
              ? { ...post, ...postContent, id: editingPost.id }
              : post
          )
        );
      } else {
        setPosts((currentPosts) => {
          const hasDuplicateId = currentPosts.some(
            (post) => post.id === savedPost.id
          );
          const nextId = hasDuplicateId
            ? Math.max(...currentPosts.map((post) => post.id), savedPost.id) + 1
            : savedPost.id;

          return [{ ...savedPost, ...postContent, id: nextId }, ...currentPosts];
        });
      }

      resetForm();
    } catch (err) {
      setError(err.message || 'পোস্ট সংরক্ষণ করা যায়নি।');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    setDeletingPostId(id);
    setError('');

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('পোস্ট ডিলিট করা যায়নি। আবার চেষ্টা করুন।');
      }

      setPosts((currentPosts) => currentPosts.filter((post) => post.id !== id));
      setLastDeletedPostId(id);
      if (editingPost?.id === id) {
        resetForm();
      }
    } catch (err) {
      setError(err.message || 'পোস্ট ডিলিট করা যায়নি।');
    } finally {
      setDeletingPostId(null);
    }
  };

  if (loading) {
    return <div className="status-msg">পোস্ট লোড হচ্ছে...</div>;
  }

  if (error && posts.length === 0) {
    return <div className="status-msg error">{error}</div>;
  }

  return (
    <main className="dashboard-container">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">আপনার কনটেন্ট এক জায়গায়</p>
          <h1>Post Dashboard</h1>
          <p className="header-description">
            পোস্ট তৈরি করুন, সম্পাদনা করুন এবং ম্যানেজ করুন।
          </p>
        </div>
        <span className="post-counter">মোট পোস্ট: {posts.length}</span>
      </header>

      {lastDeletedPostId !== null && (
        <div className="deleted-notice" role="status" aria-live="polite">
          সর্বশেষ ডিলিট করা পোস্টের ID: <strong>#{lastDeletedPostId}</strong>
        </div>
      )}

      <section className="composer" aria-labelledby="composer-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">{editingPost ? 'পোস্ট আপডেট' : 'নতুন কনটেন্ট'}</p>
            <h2 id="composer-title">
              {editingPost ? 'পোস্ট সম্পাদনা করুন' : 'নতুন পোস্ট লিখুন'}
            </h2>
          </div>
          {editingPost && (
            <button
              className="btn btn-cancel"
              type="button"
              onClick={resetForm}
              disabled={saving}
            >
              বাতিল
            </button>
          )}
        </div>

        <form className="post-form" onSubmit={handleSubmit}>
          <label htmlFor="post-title">টাইটেল</label>
          <input
            id="post-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="পোস্টের টাইটেল লিখুন"
            maxLength={200}
            required
          />

          <label htmlFor="post-body">পোস্টের বিবরণ</label>
          <textarea
            id="post-body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="আপনার পোস্ট লিখুন"
            rows={4}
            required
          />

          {error && <p className="form-error" role="alert">{error}</p>}

          <button className="btn btn-primary submit-button" type="submit" disabled={saving}>
            {saving
              ? 'সংরক্ষণ হচ্ছে...'
              : editingPost
                ? 'আপডেট করুন'
                : 'পোস্ট প্রকাশ করুন'}
          </button>
        </form>
      </section>

      <section className="posts-section" aria-labelledby="posts-title">
        <div className="section-heading">
          <div>
            <p className="eyebrow">আপনার সব পোস্ট</p>
            <h2 id="posts-title">পোস্টসমূহ</h2>
          </div>
        </div>

        {posts.length === 0 ? (
          <p className="empty-state">এখনো কোনো পোস্ট নেই। নতুন পোস্ট লিখুন।</p>
        ) : (
          <div className="posts-grid">
            {posts.map((post) => (
              <article key={post.id} className="post-card">
                <div className="card-content">
                  <span className="post-badge">Post #{post.id}</span>
                  <h3 className="post-title">{post.title}</h3>
                  <p className="post-body">{post.body}</p>
                </div>

                <div className="card-actions">
                  <button
                    className="btn btn-edit"
                    type="button"
                    onClick={() => startEditing(post)}
                    disabled={saving || deletingPostId !== null}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-delete"
                    type="button"
                    onClick={() => handleDelete(post.id)}
                    disabled={saving || deletingPostId !== null}
                  >
                    {deletingPostId === post.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
};

export default PostDashboard;
