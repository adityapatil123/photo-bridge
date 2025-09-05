import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  TextField,
  DialogActions,
  Box,
  Chip,
  Tab,
  Tabs,
  Alert,
  CircularProgress,
  CardActionArea
} from '@mui/material';
import {
  Add as AddIcon,
  PhotoLibrary as PhotoLibraryIcon,
  Collections as CollectionsIcon,
  Upload as UploadIcon,
  AccountCircle as AccountCircleIcon
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { photoService, albumService } from '../services/photoService';
import { Photo, Album } from '../types';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;
  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`simple-tabpanel-${index}`}
      aria-labelledby={`simple-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const SimpleGallery: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploadDialogOpen, setUploadDialogOpen] = useState(false);
  const [newAlbumDialogOpen, setNewAlbumDialogOpen] = useState(false);
  const [newAlbumName, setNewAlbumName] = useState('');
  const [newAlbumDescription, setNewAlbumDescription] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [photoTitle, setPhotoTitle] = useState('');
  const [photoDescription, setPhotoDescription] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [photosResponse, albumsResponse] = await Promise.all([
        photoService.getPhotos(),
        albumService.getAlbums(),
      ]);
      setPhotos(photosResponse.photos);
      setAlbums(albumsResponse.albums);
      setError(null);
    } catch (err) {
      setError('Failed to load data');
      console.error('Error fetching data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setSelectedFile(event.target.files[0]);
    }
  };

  const handlePhotoUpload = async () => {
    if (!selectedFile) return;
    
    try {
      await photoService.uploadPhoto(selectedFile, photoTitle, photoDescription);
      setUploadDialogOpen(false);
      setSelectedFile(null);
      setPhotoTitle('');
      setPhotoDescription('');
      await fetchData();
    } catch (err) {
      console.error('Error uploading photo:', err);
      setError('Failed to upload photo');
    }
  };

  const handleCreateAlbum = async () => {
    if (!newAlbumName.trim()) return;
    
    try {
      await albumService.createAlbum({
        name: newAlbumName,
        description: newAlbumDescription,
        is_public: false,
      });
      setNewAlbumDialogOpen(false);
      setNewAlbumName('');
      setNewAlbumDescription('');
      await fetchData();
    } catch (err) {
      console.error('Error creating album:', err);
      setError('Failed to create album');
    }
  };

  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <PhotoLibraryIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Photo Bridge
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

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={tabValue} onChange={handleTabChange} aria-label="gallery tabs">
            <Tab icon={<PhotoLibraryIcon />} label="Photos" />
            <Tab icon={<CollectionsIcon />} label="Albums" />
          </Tabs>
        </Box>

        <TabPanel value={tabValue} index={0}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Typography variant="h4" gutterBottom>
                My Photos ({photos.length})
              </Typography>
              {photos.length === 0 ? (
                <Box sx={{ textAlign: 'center', p: 4 }}>
                  <PhotoLibraryIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No photos yet
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Upload your first photo to get started!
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
                  {photos.map((photo) => (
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
            </>
          )}
        </TabPanel>

        <TabPanel value={tabValue} index={1}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
              <CircularProgress />
            </Box>
          ) : (
            <>
              <Typography variant="h4" gutterBottom>
                My Albums ({albums.length})
              </Typography>
              {albums.length === 0 ? (
                <Box sx={{ textAlign: 'center', p: 4 }}>
                  <CollectionsIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>
                    No albums yet
                  </Typography>
                  <Typography variant="body1" color="text.secondary">
                    Create your first album to organize your photos!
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
                    },
                    gap: 3,
                  }}
                >
                  {albums.map((album) => (
                    <Card key={album.id}>
                      <CardActionArea onClick={() => navigate(`/albums/${album.id}`)}>
                        <Box
                          sx={{
                            height: 200,
                            backgroundColor: 'grey.200',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            ...(album.cover_photo && {
                              backgroundImage: `url(${photoService.getPhotoUrl(album.cover_photo.id)})`,
                              backgroundSize: 'cover',
                              backgroundPosition: 'center',
                            }),
                          }}
                        >
                          {!album.cover_photo && (
                            <CollectionsIcon sx={{ fontSize: 64, color: 'text.secondary' }} />
                          )}
                        </Box>
                        <CardContent>
                          <Typography gutterBottom variant="h6" component="div">
                            {album.name}
                          </Typography>
                          {album.description && (
                            <Typography variant="body2" color="text.secondary">
                              {album.description}
                            </Typography>
                          )}
                          <Typography variant="caption" color="text.secondary">
                            {album.photos?.length || 0} photos
                          </Typography>
                        </CardContent>
                      </CardActionArea>
                    </Card>
                  ))}
                </Box>
              )}
            </>
          )}
        </TabPanel>
      </Container>

      {/* Upload Photo FAB - only on Photos tab */}
      {tabValue === 0 && (
        <Fab
          color="primary"
          aria-label="upload"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={() => setUploadDialogOpen(true)}
        >
          <AddIcon />
        </Fab>
      )}

      {/* Create Album FAB - only on Albums tab */}
      {tabValue === 1 && (
        <Fab
          color="primary"
          aria-label="create album"
          sx={{ position: 'fixed', bottom: 16, right: 16 }}
          onClick={() => setNewAlbumDialogOpen(true)}
        >
          <CollectionsIcon />
        </Fab>
      )}

      {/* Upload Photo Dialog */}
      <Dialog open={uploadDialogOpen} onClose={() => setUploadDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Upload Photo</DialogTitle>
        <DialogContent>
          <input
            accept="image/*"
            style={{ display: 'none' }}
            id="photo-file-input"
            type="file"
            onChange={handleFileSelect}
          />
          <label htmlFor="photo-file-input">
            <Button
              variant="outlined"
              component="span"
              fullWidth
              startIcon={<UploadIcon />}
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
          <Button onClick={() => setUploadDialogOpen(false)}>Cancel</Button>
          <Button onClick={handlePhotoUpload} disabled={!selectedFile} variant="contained">
            Upload
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Album Dialog */}
      <Dialog open={newAlbumDialogOpen} onClose={() => setNewAlbumDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Album</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Album Name"
            fullWidth
            variant="outlined"
            value={newAlbumName}
            onChange={(e) => setNewAlbumName(e.target.value)}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Description (optional)"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={newAlbumDescription}
            onChange={(e) => setNewAlbumDescription(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewAlbumDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateAlbum} disabled={!newAlbumName.trim()} variant="contained">
            Create Album
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default SimpleGallery;