export const officePhotos = [
  {
    src: '/media/office/office-01-director-desk.jpg',
    captionKey: 'caption1',
    width: 2016,
    height: 1512,
  },
  {
    src: '/media/office/office-02-lounge-workspace.jpg',
    captionKey: 'caption2',
    width: 2016,
    height: 1512,
  },
  {
    src: '/media/office/office-03-workstations.jpg',
    captionKey: 'caption3',
    width: 2016,
    height: 1512,
  },
] as const;

export type OfficeCaptionKey = (typeof officePhotos)[number]['captionKey'];
