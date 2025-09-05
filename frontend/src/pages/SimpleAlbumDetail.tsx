import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Container,
  Card,
  CardMedia,
  CardContent,
  Fab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Chip,
  Alert,
  CircularProgress,
  IconButton,
  Grid,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Checkbox,
  Avatar,
  TextField,
  Menu,
  MenuItem,
  ListItemIcon,
  SpeedDial,
  SpeedDialIcon,
  SpeedDialAction
} from '@mui/material';
import {
  ArrowBack as ArrowBackIcon,
  Add as AddIcon,
  PhotoLibrary as PhotoLibraryIcon,
  Collections as CollectionsIcon,
  Share as ShareIcon,
  Settings as SettingsIcon,
  AccountCircle as AccountCircleIcon,
  Upload as UploadIcon,
  CloudUpload as CloudUploadIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { photoService, albumService } from '../services/photoService';
import { Photo, Album } from '../types';

const SimpleAlbumDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [album, setAlbum] = useState<Album | null>(null);
  const [allPhotos, setAllPhotos] = useState<Photo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addPhotosDialogOpen, setAddPhotosDialogOpen] = useState(false);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [selectedPhotoIds, setSelectedPhotoIds] = useState<number[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [photoTitle, setPhotoTitle] = useState('');
  const [photoDescription, setPhotoDescription] = useState('');
  const [addingPhotos, setAddingPhotos] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchAlbumAndPhotos();
    }
  }, [id]);

  const fetchAlbumAndPhotos = async () => {
    try {
      setLoading(true);
      const [albumResponse, photosResponse] = await Promise.all([
        albumService.getAlbum(Number(id)),
        photoService.getPhotos()
      ]);
      setAlbum(albumResponse);
      // Filter out photos already in the album
      const albumPhotoIds = albumResponse.photos?.map(p => p.id) || [];
      const availablePhotos = photosResponse.photos.filter(
        photo => !albumPhotoIds.includes(photo.id)
      );
      setAllPhotos(availablePhotos);
      setError(null);
    } catch (err) {
      setError('Failed to load album');
      console.error('Error fetching album:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPhotos = async () => {
    if (!album || selectedPhotoIds.length === 0) return;
    
    try {
      setAddingPhotos(true);
      await albumService.addPhotosToAlbum(album.id, selectedPhotoIds);
      setAddPhotosDialogOpen(false);
      setSelectedPhotoIds([]);
      await fetchAlbumAndPhotos(); // Refresh data
    } catch (err) {
      console.error('Error adding photos:', err);
      setError('Failed to add photos to album');
    } finally {
      setAddingPhotos(false);
    }
  };

  const togglePhotoSelection = (photoId: number) => {
    setSelectedPhotoIds(prev => 
      prev.includes(photoId)
        ? prev.filter(id => id !== photoId)
        : [...prev, photoId]
    );
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setSelectedFile(event.target.files[0]);
    }
  };

  const handleDirectUpload = async () => {
    if (!selectedFile || !album) return;
    
    try {
      setUploading(true);
      // Upload the photo first
      const uploadedPhoto = await photoService.uploadPhoto(
        selectedFile, 
        photoTitle, 
        photoDescription
      );
      
      // Add the uploaded photo to the album
      await albumService.addPhotosToAlbum(album.id, [uploadedPhoto.id]);
      
      // Reset form and close dialog
      setUploadDialogOpen(false);
      setSelectedFile(null);
      setPhotoTitle('');
      setPhotoDescription('');
      
      // Refresh data
      await fetchAlbumAndPhotos();
    } catch (err) {
      console.error('Error uploading photo:', err);
      setError('Failed to upload photo to album');
    } finally {
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ flexGrow: 1 }}>
        <AppBar position="static">
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="back"
              onClick={() => navigate('/')}
            >
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Loading...
            </Typography>
          </Toolbar>
        </AppBar>
        <Container maxWidth="lg" sx={{ mt: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        </Container>
      </Box>
    );
  }

  if (error || !album) {
    return (
      <Box sx={{ flexGrow: 1 }}>
        <AppBar position="static">
          <Toolbar>
            <IconButton
              edge="start"
              color="inherit"
              aria-label="back"
              onClick={() => navigate('/')}
            >
              <ArrowBackIcon />
            </IconButton>
            <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
              Album Not Found
            </Typography>
          </Toolbar>
        </AppBar>
        <Container maxWidth="lg" sx={{ mt: 4 }}>
          <Box sx={{ textAlign: 'center', p: 4 }}>
            <Typography variant="h4" gutterBottom>
              Album not found
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
              The album you're looking for doesn't exist.
            </Typography>
            <Button variant="contained" onClick={() => navigate('/')}>
              Back to Gallery
            </Button>
          </Box>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="back"
            onClick={() => navigate('/')}
          >
            <ArrowBackIcon />
          </IconButton>
          <CollectionsIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            {album.name}
          </Typography>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Chip
              icon={<AccountCircleIcon />}
              label={`${user?.first_name} ${user?.last_name}`}
              variant="outlined"
              sx={{ color: 'white', borderColor: 'white' }}
            />
            <Button color="inherit" onClick={logout}>
              Logout
            </Button>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {/* Album Info */}
        <Box sx={{ mb: 4 }}>
          <Typography variant="h3" gutterBottom>
            {album.name}
          </Typography>
          {album.description && (
            <Typography variant="body1" color="text.secondary" gutterBottom>
              {album.description}
            </Typography>
          )}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mt: 2 }}>
            <Chip 
              label={`${album.photos?.length || 0} photos`} 
              variant="outlined" 
            />
            {album.is_public && (
              <Chip label="Public" color="success" variant="outlined" />
            )}
            <Typography variant="caption" color="text.secondary">
              Created {new Date(album.created_at).toLocaleDateString()}
            </Typography>
          </Box>
        </Box>

        {/* Photos Grid */}
        {album.photos && album.photos.length === 0 ? (
          <Box sx={{ textAlign: 'center', p: 4 }}>
            <PhotoLibraryIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" gutterBottom>
              No photos in this album yet
            </Typography>
            <Typography variant="body1" color="text.secondary">
              Add some photos to get started!
            </Typography>
          </Box>
        ) : (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'repeat(1, 1fr)',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(3, 1fr)',
                lg: 'repeat(4, 1fr)',
              },
              gap: 3,
            }}
          >
            {album.photos?.map((photo) => (
              <Card key={photo.id}>
                <CardMedia
                  component="img"
                  height={200}
                  image={photoService.getPhotoUrl(photo.id)}
                  alt={photo.title || photo.original_name}
                  sx={{ objectFit: 'cover' }}
                />
                <CardContent>
                  <Typography gutterBottom variant="h6" component="div" noWrap>
                    {photo.title || photo.original_name}
                  </Typography>
                  {photo.description && (
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {photo.description}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            ))}
          </Box>
        )}
      </Container>

      {/* SpeedDial for photo actions */}
      <SpeedDial
        ariaLabel="Photo actions"
        sx={{ position: 'fixed', bottom: 16, right: 16 }}
        icon={<SpeedDialIcon />}
      >
        <SpeedDialAction
          icon={<CloudUploadIcon />}
          tooltipTitle="Upload New Photo"
          onClick={() => setUploadDialogOpen(true)}
        />
        <SpeedDialAction
          icon={<PhotoLibraryIcon />}
          tooltipTitle="Add Existing Photos"
          onClick={() => setAddPhotosDialogOpen(true)}
        />
      </SpeedDial>

      {/* Add Photos Dialog */}
      <Dialog 
        open={addPhotosDialogOpen} 
        onClose={() => setAddPhotosDialogOpen(false)} 
        maxWidth="md" 
        fullWidth
      >
        <DialogTitle>Add Photos to Album</DialogTitle>
        <DialogContent>
          {allPhotos.length === 0 ? (
            <Box sx={{ textAlign: 'center', p: 4 }}>
              <Typography variant="body1" color="text.secondary">
                No available photos to add. All your photos are already in this album or you haven't uploaded any photos yet.
              </Typography>
            </Box>
          ) : (
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(2, 1fr)',
                  sm: 'repeat(3, 1fr)',
                  md: 'repeat(4, 1fr)',
                },
                gap: 2,
                mt: 2,
              }}
            >
              {allPhotos.map((photo) => (
                <Card 
                  key={photo.id} 
                  sx={{ 
                    cursor: 'pointer',
                    border: selectedPhotoIds.includes(photo.id) ? 2 : 0,
                    borderColor: 'primary.main'
                  }}
                  onClick={() => togglePhotoSelection(photo.id)}
                >
                  <Box sx={{ position: 'relative' }}>
                    <CardMedia
                      component="img"
                      height={120}
                      image={photoService.getPhotoUrl(photo.id)}
                      alt={photo.title || photo.original_name}
                      sx={{ objectFit: 'cover' }}
                    />
                    <Checkbox
                      checked={selectedPhotoIds.includes(photo.id)}
                      sx={{
                        position: 'absolute',
                        top: 8,
                        right: 8,
                        bgcolor: 'rgba(255, 255, 255, 0.8)',
                        borderRadius: '50%',
                      }}
                    />
                  </Box>
                  <CardContent sx={{ p: 1 }}>
                    <Typography variant="caption" noWrap>
                      {photo.title || photo.original_name}
                    </Typography>
                  </CardContent>
                </Card>
              ))}
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAddPhotosDialogOpen(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleAddPhotos} 
            disabled={selectedPhotoIds.length === 0 || addingPhotos}
            variant="contained"
          >
            {addingPhotos ? 'Adding...' : `Add ${selectedPhotoIds.length} Photo${selectedPhotoIds.length !== 1 ? 's' : ''}`}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Upload Photo Dialog */}
      <Dialog 
        open={uploadDialogOpen} 
        onClose={() => setUploadDialogOpen(false)} 
        maxWidth="sm" 
        fullWidth
      >
        <DialogTitle>Upload Photo to Album</DialogTitle>
        <DialogContent>
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              Upload a new photo directly to "{album?.name}" album
            </Typography>
          </Box>
          
          <input
            accept="image/*"
            style={{ display: 'none' }}
            id="album-photo-file-input"
            type="file"
            onChange={handleFileSelect}
          />
          <label htmlFor="album-photo-file-input">
            <Button
              variant="outlined"
              component="span"
              fullWidth
              startIcon={<CloudUploadIcon />}
              sx={{ mb: 2 }}
            >
              {selectedFile ? selectedFile.name : 'Choose Photo'}
            </Button>
          </label>
          
          <TextField
            autoFocus
            margin="dense"
            label="Title (optional)"
            fullWidth
            variant="outlined"
            value={photoTitle}
            onChange={(e) => setPhotoTitle(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Description (optional)"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={photoDescription}
            onChange={(e) => setPhotoDescription(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setUploadDialogOpen(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleDirectUpload} 
            disabled={!selectedFile || uploading}
            variant="contained"
          >
            {uploading ? 'Uploading...' : 'Upload to Album'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SimpleAlbumDetail;