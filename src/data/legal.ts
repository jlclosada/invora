import { site } from '@/config/site';

export interface LegalSection {
  heading: string;
  paragraphs: string[];
}

export interface LegalDoc {
  slug: string;
  title: string;
  subtitle: string;
  sections: LegalSection[];
}

/**
 * Textos legales base para Invora. Plantillas orientativas en español (España),
 * pensadas para un SaaS sin cuentas de usuario cuyos datos se almacenan en el
 * navegador y cuyo pago gestiona un Merchant of Record (Lemon Squeezy).
 *
 * ⚠️ No es asesoramiento jurídico. Ajusta y revisa con un profesional.
 */
export const legalDocs: Record<string, LegalDoc> = {
  'aviso-legal': {
    slug: 'aviso-legal',
    title: 'Aviso legal',
    subtitle: `Última actualización: ${site.legalUpdatedAt}`,
    sections: [
      {
        heading: '1. Titular del sitio',
        paragraphs: [
          `En cumplimiento de la Ley 34/2002 de Servicios de la Sociedad de la Información y de Comercio Electrónico (LSSI-CE), se informa de que el titular de ${site.brand} es ${site.ownerName}, con NIF/CIF ${site.ownerTaxId} y domicilio en ${site.ownerAddress}.`,
          `Puedes contactar en cualquier momento a través del correo ${site.contactEmail}.`,
        ],
      },
      {
        heading: '2. Objeto',
        paragraphs: [
          `${site.brand} es una aplicación web que permite crear facturas y presupuestos en formato PDF. La aplicación funciona íntegramente en tu navegador: los documentos, clientes y datos que introduces se almacenan localmente en tu dispositivo mediante el almacenamiento del navegador (localStorage).`,
          'El titular no aloja ni tiene acceso a los datos que introduces en la aplicación, salvo lo estrictamente necesario para procesar el pago de la versión Pro a través del proveedor indicado en la Política de Privacidad.',
        ],
      },
      {
        heading: '3. Condiciones de uso',
        paragraphs: [
          'El acceso y uso de este sitio atribuye la condición de usuario e implica la aceptación de las presentes condiciones. El usuario se compromete a hacer un uso adecuado de los contenidos y servicios y a no emplearlos con fines ilícitos.',
          'El titular podrá modificar, suspender o interrumpir el servicio en cualquier momento sin necesidad de previo aviso.',
        ],
      },
      {
        heading: '4. Propiedad intelectual',
        paragraphs: [
          `Los derechos de propiedad intelectual del sitio y de sus contenidos (código, diseño, textos, logotipos) pertenecen al titular, salvo indicación en contrario. Queda prohibida su reproducción total o parcial sin autorización expresa.`,
        ],
      },
      {
        heading: '5. Responsabilidad',
        paragraphs: [
          'El titular no se responsabiliza de los errores u omisiones en los documentos generados por el usuario, ni del uso que este haga de dichos documentos. El usuario es el único responsable de la veracidad, legalidad y validez fiscal de las facturas y presupuestos que emite.',
          'Al almacenarse los datos únicamente en tu navegador, el titular no puede recuperar información perdida por borrado de caché, cambio de dispositivo o fallo del equipo. Se recomienda exportar y guardar copias de tus documentos.',
        ],
      },
      {
        heading: '6. Legislación aplicable',
        paragraphs: [
          'Las presentes condiciones se rigen por la legislación española. Para la resolución de cualquier controversia, las partes se someten a los juzgados y tribunales que correspondan conforme a derecho.',
        ],
      },
    ],
  },

  privacidad: {
    slug: 'privacidad',
    title: 'Política de privacidad',
    subtitle: `Última actualización: ${site.legalUpdatedAt}`,
    sections: [
      {
        heading: '1. Responsable del tratamiento',
        paragraphs: [
          `El responsable del tratamiento de los datos es ${site.ownerName}, NIF/CIF ${site.ownerTaxId}, con domicilio en ${site.ownerAddress} y correo de contacto ${site.contactEmail}.`,
        ],
      },
      {
        heading: '2. Datos que tratamos',
        paragraphs: [
          `Datos que introduces en la app (datos de tu empresa, clientes, importes): se almacenan exclusivamente en tu navegador (localStorage). No se envían ni se almacenan en servidores del titular. El titular no accede a ellos.`,
          `Datos de compra de la versión Pro: cuando adquieres Invora Pro, el pago se procesa a través de ${site.paymentProcessor} (Lemon Squeezy), que actúa como "Merchant of Record". Lemon Squeezy trata tu email y datos de pago para gestionar la transacción, la facturación y los impuestos. Consulta su política en lemonsqueezy.com.`,
          `Clave de licencia: para activar Pro, tu clave de licencia se guarda localmente en tu navegador y se valida contra la API pública de Lemon Squeezy.`,
        ],
      },
      {
        heading: '3. Finalidad y base jurídica',
        paragraphs: [
          'Tratamos los datos de compra para ejecutar el contrato de licencia (art. 6.1.b RGPD) y para cumplir obligaciones legales y fiscales (art. 6.1.c RGPD). El resto de datos que introduces se procesan localmente en tu dispositivo bajo tu control.',
        ],
      },
      {
        heading: '4. Conservación',
        paragraphs: [
          'Los datos que introduces en la app permanecen en tu navegador hasta que los borres. Los datos de facturación gestionados por Lemon Squeezy se conservan según sus políticas y las obligaciones legales aplicables.',
        ],
      },
      {
        heading: '5. Destinatarios',
        paragraphs: [
          `No cedemos tus datos a terceros salvo a ${site.paymentProcessor} para la gestión del pago, y cuando exista obligación legal.`,
        ],
      },
      {
        heading: '6. Tus derechos',
        paragraphs: [
          `Puedes ejercer los derechos de acceso, rectificación, supresión, oposición, limitación y portabilidad escribiendo a ${site.contactEmail}. También puedes reclamar ante la Agencia Española de Protección de Datos (www.aepd.es).`,
          'Respecto a los datos almacenados en tu navegador, puedes eliminarlos en cualquier momento borrando los datos del sitio o usando la opción de reinicio dentro de la app.',
        ],
      },
    ],
  },

  terminos: {
    slug: 'terminos',
    title: 'Términos y condiciones',
    subtitle: `Última actualización: ${site.legalUpdatedAt}`,
    sections: [
      {
        heading: '1. Aceptación',
        paragraphs: [
          `Al utilizar ${site.brand} aceptas estos Términos y Condiciones. Si no estás de acuerdo, no utilices el servicio.`,
        ],
      },
      {
        heading: '2. Descripción del servicio',
        paragraphs: [
          'Invora ofrece una versión gratuita (con marca de agua y límite de documentos) y una versión Pro de pago que desbloquea funciones adicionales (documentos ilimitados, sin marca de agua, plantillas premium, enlace de pago, envío por email, recordatorios, facturas recurrentes y exportación CSV).',
          'El servicio se presta "tal cual", sin garantías de disponibilidad ininterrumpida.',
        ],
      },
      {
        heading: '3. Precio y pago',
        paragraphs: [
          `La versión Pro tiene un precio de ${site.brand} indicado en la página de Precios. El pago se realiza a través de ${site.paymentProcessor}, que emite la factura correspondiente y gestiona los impuestos aplicables.`,
          'La licencia se activa introduciendo la clave recibida por email. La activación se guarda en tu navegador.',
        ],
      },
      {
        heading: '4. Derecho de desistimiento',
        paragraphs: [
          'Al tratarse de contenido digital de ejecución inmediata, al completar la compra y activar la licencia aceptas que comienza la prestación y que puedes perder el derecho de desistimiento de 14 días previsto para consumidores, conforme a la normativa aplicable. Para cualquier incidencia o solicitud de reembolso, contacta en ' +
            site.contactEmail +
            '.',
        ],
      },
      {
        heading: '5. Uso aceptable',
        paragraphs: [
          'Te comprometes a no usar Invora para actividades ilícitas ni para emitir documentos fraudulentos. Eres el único responsable del contenido y validez legal de los documentos que generas.',
        ],
      },
      {
        heading: '6. Limitación de responsabilidad',
        paragraphs: [
          'En la medida permitida por la ley, el titular no será responsable de daños indirectos, pérdida de datos almacenados en tu navegador ni de perjuicios derivados del uso de los documentos generados.',
        ],
      },
      {
        heading: '7. Modificaciones',
        paragraphs: [
          'El titular podrá actualizar estos términos. La versión vigente será siempre la publicada en esta página.',
        ],
      },
    ],
  },

  cookies: {
    slug: 'cookies',
    title: 'Política de cookies',
    subtitle: `Última actualización: ${site.legalUpdatedAt}`,
    sections: [
      {
        heading: '1. Uso de almacenamiento local',
        paragraphs: [
          'Invora no utiliza cookies de seguimiento ni de publicidad. La aplicación emplea el almacenamiento local del navegador (localStorage) exclusivamente para guardar tus documentos, preferencias y clave de licencia en tu propio dispositivo. Esta información no se comparte con el titular.',
        ],
      },
      {
        heading: '2. Terceros',
        paragraphs: [
          `Durante el proceso de pago, ${site.paymentProcessor} puede utilizar sus propias cookies para gestionar la transacción de forma segura. Consulta su política de cookies en su sitio web.`,
        ],
      },
      {
        heading: '3. Gestión',
        paragraphs: [
          'Puedes borrar el almacenamiento local en cualquier momento desde la configuración de tu navegador o mediante la opción de reinicio de datos dentro de la aplicación.',
        ],
      },
    ],
  },
};

export const legalNav = [
  { slug: 'aviso-legal', label: 'Aviso legal' },
  { slug: 'privacidad', label: 'Privacidad' },
  { slug: 'terminos', label: 'Términos' },
  { slug: 'cookies', label: 'Cookies' },
];
