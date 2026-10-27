const folder = '/images/casa';

export const housePhotos = [
  { src: `${folder}/interior1.jpg`, title: { es: 'Un rincón para compartir', en: 'A place to come together' }, alt: { es: 'Zona de estar con sofá, barra y techo de madera en Villa Cuevita', en: 'Sofa, counter and timber ceiling in the living area at Villa Cuevita' } },
  { src: `${folder}/interior2.jpg`, title: { es: 'La cocina, a tu ritmo', en: 'A kitchen at your own pace' }, alt: { es: 'Vista de la cocina con encimera, frigorífico y barbacoa', en: 'Kitchen with a countertop, fridge and barbecue' } },
  { src: `${folder}/interior3.jpg`, title: { es: 'Sabores de casa', en: 'A taste of home' }, alt: { es: 'Cocina de Villa Cuevita con horno, fregadero y suelo de aspecto madera', en: 'Villa Cuevita kitchen with an oven, sink and wood-effect flooring' } },
  { src: `${folder}/interior4.jpg`, title: { es: 'El gusto de cocinar juntos', en: 'The joy of cooking together' }, alt: { es: 'Detalle de la barbacoa en la zona de cocina de Villa Cuevita', en: 'Close-up of the barbecue in the kitchen area at Villa Cuevita' } },
  { src: `${folder}/exterior1.jpg`, title: { es: 'Entre montañas y cielo', en: 'Between mountains and sky' }, alt: { es: 'Terraza y piscina de Villa Cuevita entre las montañas de Gáldar', en: 'Villa Cuevita terrace and pool surrounded by the mountains of Gáldar' } },
  { src: `${folder}/piscina.jpg`, title: { es: 'Un baño con vistas', en: 'A dip with a view' }, alt: { es: 'Piscina de Villa Cuevita con vistas hacia la costa de Gran Canaria', en: 'Villa Cuevita pool overlooking the coast of Gran Canaria' } },
  { src: `${folder}/exteriornoche.jpg`, title: { es: 'Cuando cae la noche', en: 'When evening falls' }, alt: { es: 'Piscina y terraza iluminadas de Villa Cuevita al anochecer', en: 'The illuminated pool and terrace at Villa Cuevita at night' } },
];

export const interiorPhotos = housePhotos.slice(0, 4);
export const photos = { hero: housePhotos[4].src, interior: housePhotos[0].src, pool: housePhotos[5].src, night: housePhotos[6].src };
