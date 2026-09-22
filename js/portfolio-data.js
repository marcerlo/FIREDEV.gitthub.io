/* ==========================================================================
   PORTAFOLIO — FIREDEV
   ==========================================================================
   Para agregar un proyecto nuevo, copia un bloque { } y complétalo.
   No necesitas tocar el HTML ni el CSS: la tarjeta se genera sola.

   Campos:
   - nombre:     Nombre del proyecto/cliente
   - categoria:  Rubro o tipo de trabajo (una línea corta)
   - url:        Link a la web publicada
   - imagen:     Ícono / logo del proyecto (cuadrado funciona mejor)
   - dev:        Nombre del desarrollador (déjalo igual salvo que cambie)
   - destacado:  true = aparece en la carga inicial de la sección
                 false = queda disponible detrás del botón "Ver más proyectos"
   ========================================================================== */

const PORTAFOLIO = [

  // ---------- Destacados (los 4 que se muestran primero) ----------
  {
    nombre: "Urma Home Deco",
    categoria: "Tienda de cojines",
    url: "https://urmahomedeco.com/",
    imagen: "https://urma.pe/wp-content/uploads/2022/10/cropped-favicon-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: true
  },
  {
    nombre: "Arka Import",
    categoria: "Tienda online",
    url: "https://arkaimport.com/",
    imagen: "https://arkaimport.com/wp-content/uploads/2026/01/cropped-Favicon-arka-192x192.png",
    dev: "Nicolas Pintado Torre",
    destacado: true
  },
  {
    nombre: "Nova Habitat",
    categoria: "Proyectos inmobiliarios",
    url: "https://novahabitatperu.com/",
    imagen: "https://novahabitatperu.com/wp-content/uploads/2026/01/cropped-favi-nova-habitat-1-2-192x192.png",
    dev: "Nicolas Pintado Torre",
    destacado: true
  },
  {
    nombre: "ED Creativos",
    categoria: "Servicios web, mail y host",
    url: "https://edcreativos.com/",
    imagen: "https://edcreativos.com/wp-content/uploads/2024/01/cropped-EC-Favicon-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: true
  },

  // ---------- Resto del portafolio (detrás de "Ver más proyectos") ----------
  {
    nombre: "All Support",
    categoria: "Trade marketing",
    url: "https://allsupport.pe/",
    imagen: "https://allsupport.pe/wp-content/uploads/2025/08/cropped-favicon-allsupport-2-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Master GPS Perú",
    categoria: "Tienda de GPS",
    url: "https://tienda.masterperugps.com/",
    imagen: "https://tienda.masterperugps.com/wp-content/uploads/2025/05/cropped-favicon-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Aroma Pura",
    categoria: "Tienda de perfumes",
    url: "https://aromapura.pe/",
    imagen: "https://aromapura.pe/wp-content/uploads/2025/11/cropped-favicon-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Ignax",
    categoria: "Catálogo de EPPs",
    url: "https://ignaxproteccion.com/",
    imagen: "https://ignaxproteccion.com/wp-content/uploads/2025/12/cropped-favi-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Corelación",
    categoria: "Marketing",
    url: "https://corelacionperu.com/",
    imagen: "https://corelacionperu.com/wp-content/uploads/2026/01/cropped-favi-corelacion-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "KK Service",
    categoria: "Ferretería",
    url: "https://kkservicesac.com/",
    imagen: "https://kkservicesac.com/wp-content/uploads/2025/12/cropped-favi-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "El Día del Lunar",
    categoria: "Prevención de cáncer de piel",
    url: "https://diadellunar.pe/",
    imagen: "https://diadellunar.pe/wp-content/uploads/2026/01/cropped-FAVICON-EL-DIA-DEL-LUNAR-1-192x192.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Barbara",
    categoria: "Tienda de vestidos",
    url: "https://barbaratelier.com/",
    imagen: "https://barbaratelier.com/wp-content/uploads/2025/12/cropped-favicon-barbara-192x192.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Velasquez",
    categoria: "Funeraria",
    url: "https://funerariavelasquez.com/",
    imagen: "https://funerariavelasquez.com/wp-content/uploads/2025/10/cropped-faviconvelasques-192x192.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Latin Food",
    categoria: "Chocolatería nacional",
    url: "https://latinfoodperu.com/",
    imagen: "https://latinfoodperu.com/wp-content/uploads/2024/10/cropped-FAVICON-png-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Buzz Digital",
    categoria: "Agencia digital",
    url: "https://www.buzzagenciadigital.com/",
    imagen: "https://www.buzzagenciadigital.com/wp-content/uploads/2023/08/cropped-favi-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Global Recycling",
    categoria: "Exportación de residuos reciclables",
    url: "https://grslatam.com/",
    imagen: "https://grslatam.com/wp-content/uploads/2025/03/cropped-favi-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "D-Vlant",
    categoria: "Servicios de servidores",
    url: "https://d-vlant.org/",
    imagen: "https://d-vlant.org/wp-content/uploads/2024/09/cropped-ico-1-180x180.gif",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Campoy Text",
    categoria: "Venta y distribuidora textil",
    url: "https://campoytex.com/",
    imagen: "https://campoytex.com/wp-content/uploads/2024/05/cropped-Favicon_Mesa-de-trabajo-1-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Didácticos Yocusa",
    categoria: "Tienda de juguetes",
    url: "https://didacticosyocusa.com/",
    imagen: "https://didacticosyocusa.com/wp-content/uploads/2025/09/cropped-favicon-yocusa-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Sopecard",
    categoria: "Sociedad Peruana de Cardiología",
    url: "https://sopecard.org/",
    imagen: "https://sopecard.org/wp-content/uploads/2023/12/cropped-Cubo1-2-5-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Exhibideas",
    categoria: "Tienda de muebles",
    url: "https://exhibideas.com.pe/",
    imagen: "https://exhibideas.com.pe/wp-content/uploads/2024/07/cropped-favi-Icon-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Luigi",
    categoria: "Tienda de carteras",
    url: "https://luigi.pe/",
    imagen: "https://luigi.pe/wp-content/uploads/2025/09/cropped-favicon-180x180.avif",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "KAS S.A.C.",
    categoria: "Catálogo online",
    url: "https://comercializadorakas.com/",
    imagen: "https://comercializadorakas.com/wp-content/uploads/2026/04/cropped-favion-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  },
  {
    nombre: "Anemec",
    categoria: "Academia internacional",
    url: "https://anemecacademy.com/",
    imagen: "https://anemecacademy.com/wp-content/uploads/2024/12/cropped-favi-180x180.png",
    dev: "Nicolas Pintado Torre",
    destacado: false
  }
];
