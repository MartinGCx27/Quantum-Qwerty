from django.shortcuts import render, redirect
from django.contrib import messages
from django.utils import timezone
from .forms import FormContact
from django.http import JsonResponse
from django.conf import settings
from django.templatetags.static import static
import requests
from django.core.mail import send_mail


# Create your views here.
def index(request):
    logos = [
        {'src': 'img/c_sharp.png','class': ''},
        {'src': 'img/html-5.png', 'class': ''},
        {'src': 'img/css-3.png', 'class': ''},
        {'src': 'img/javascript.png', 'class': ''},
        {'src': 'img/bootstrap.png', 'class': ''},
        {'src': 'img/django.png', 'class': ''},
        {'src': 'img/git.png', 'class': ''},
        {'src': 'img/mysql.png', 'class': ''},
        {'src': 'img/python.png', 'class': ''},
        {'src': 'img/php.png', 'class': ''},
        {'src': 'img/java.png', 'class': ''},
        {'src': 'img/laravel.png', 'class': ''},
        {'src': 'img/react.png', 'class': ''},
        {'src': 'img/swift.png', 'class': 'swift'},
        {'src': 'img/android_studio.png', 'class': 'android'},
        {'src': 'img/wordpress.png', 'class': 'wordpress'}
    ]
    desafios = [
        {'titulo': 'Visión por computadora', 'icono_url': static('img/exploring2.png')},
        {'titulo': 'Educación',              'icono_url': static('img/methodWork1.jpg')},
        {'titulo': 'Web shops',              'icono_url': static('img/web-c.jpg')},
        {'titulo': 'Landing pages',          'icono_url': static('img/brand-services.jpg')},
        {'titulo': 'Dashboards',             'icono_url': static('img/data-services.jpg')},
        {'titulo': 'Apps',                   'icono_url': static('img/methodWork3.jpg')},
    ]
    
    # pdb.set_trace()
    return render(request, 'index.html', {'logos': logos, 'desafios': desafios})


    
def ContactUs(request):
    # Verificamos si la petición es POST y además viene por AJAX (usando cabecera x-requested-with) -LGS
    # EVITA LA RECARGA DEL SUBMIT-LGS
    if request.method == 'POST' and request.headers.get('x-requested-with') == 'XMLHttpRequest':
        # Cargamos los datos enviados al formulario -LGS
        form = FormContact(request.POST)

        # Validamos el formulario (campos requeridos, formatos, etc.) -LGS
        if not form.is_valid():
            # Si el formulario NO es válido, regresamos errores en formato JSON -LGS
            return JsonResponse({
                'success': False,
                'errors': form.errors.get_json_data(escape_html=True)
            })

        # Obtenemos el token que envía reCAPTCHA en el formulario -LGS
        recaptcha_response = request.POST.get('g-recaptcha-response')

        # Armamos los datos que vamos a enviar a Google para validar el captcha -LGS
        data = {
            'secret': settings.RECAPTCHA_SECRET_KEY,  # clave privada -LGS
            'response': recaptcha_response            # token generado por el widget -LGS
        }

        # URL oficial de Google para verificar reCAPTCHA -LGS
        verify_url = 'https://www.google.com/recaptcha/api/siteverify'

        # Hacemos una petición POST a Google con la data -LGS
        r = requests.post(verify_url, data=data)
        result = r.json()  # Obtenemos la respuesta en JSON -LGS

        # Si Google responde que no es válido, regresamos error JSON -LGS
        if not result.get('success'):
            return JsonResponse({
                'success': False,
                'errors': {
                    'captcha': [{
                        'message': '❌ Verificación reCAPTCHA fallida. Por favor inténtalo de nuevo.'
                    }]
                }
            })

        # Si todo está correcto hasta aquí, guardamos el formulario en la base de datos -LGS
        instance = form.save()

        # Usar instace para debug o print, relacionar modelos, o redirijir datos JSON -LGS

        # Obtenemos los datos limpios del formulario para enviarlos por correo -LGS
        nombre = form.cleaned_data.get('name_contact')
        apellido = form.cleaned_data.get('lastname_contact')
        email = form.cleaned_data.get('email_contact')
        telefono = form.cleaned_data.get('phone_contact')
        mensaje = form.cleaned_data.get('comments_contact')

        # # Armamos el asunto y contenido del correo
        asunto = f"Nuevo mensaje de contacto de {nombre} {apellido}"
        contenido = f"""
               Se recibió un nuevo mensaje de contacto:

                Nombre: {nombre}
                Apellido: {apellido}
                Email: {email}
                Teléfono: {telefono}

                Mensaje:
                {mensaje}
                """

        # Envia el correo -LGS
        try:
            send_mail(
                subject=asunto,
                message=contenido,
                from_email=settings.DEFAULT_FROM_EMAIL,      # Remitente configurado en settings -LGS
                recipient_list=settings.RECIPIENT_LIST,      # A quién le llegará -LGS
                fail_silently=False,
            )
        except Exception as e:
            # Si falla el envío del correo, devolvemos error JSON -LGS
            return JsonResponse({
                'success': False,
                'message': f'Ocurrió un error enviando el correo: {e}'
            })

        # ✅ Si todo salió bien, agregamos un mensaje de éxito a Django messages -LGS
        messages.success(request, 'Formulario enviado correctamente ✅')

        # Devolvemos un JSON indicando éxito (puedes usar redirect_url en JS) -LGS
        return JsonResponse({'success': True, 'redirect_url': request.path})
    
    # Si NO es POST o no es AJAX, simplemente mostramos el formulario vacío -LGS
    form = FormContact()
    # pdb.set_trace()
    return render(request, 'ContactUs.html', {
         'form': form,
         'RECAPTCHA_SITE_KEY': settings.RECAPTCHA_SITE_KEY 
        })



def aboutUs(request):
    return render(request, 'aboutUs.html')

def services(request):
    return render(request, 'services.html')

def ia_solutions(request):
    ia_services = [
        {
            'title': 'Automatizaciones con n8n',
            'icon': 'bi-diagram-3',
            'summary': 'Conectamos tus herramientas y automatizamos procesos repetitivos sin que nadie tenga que hacerlo a mano.',
            'que_hacemos': 'Diseñamos flujos de automatización con n8n que conectan tus aplicaciones, formularios, bases de datos y APIs, eliminando tareas manuales repetitivas.',
            'como_lo_hacemos': 'Mapeamos tus procesos actuales, identificamos los pasos automatizables y construimos flujos visuales que se ejecutan solos ante cada evento, sin depender de que alguien lo recuerde hacer.',
            'beneficios': 'Menos errores humanos, respuestas instantáneas y equipos que dedican su tiempo a decisiones, no a copiar y pegar información entre sistemas.',
        },
        {
            'title': 'Chatbots Inteligentes',
            'icon': 'bi-chat-dots',
            'summary': 'Bots que atienden, responden y venden por ti, las 24 horas, en el canal donde esté tu cliente.',
            'que_hacemos': 'Creamos chatbots con IA que atienden consultas, califican clientes potenciales y acompañan el proceso de venta en WhatsApp, redes sociales y tu sitio web.',
            'como_lo_hacemos': 'Entrenamos al bot con la información real de tu negocio y definimos en qué momento debe escalar la conversación a una persona, para que nunca se sienta robótico cuando importa.',
            'beneficios': 'Atención inmediata a cualquier hora, más conversaciones atendidas al mismo tiempo, y un equipo humano que solo interviene donde realmente aporta valor.',
        },
        {
            'title': 'Generación de Contenido con IA',
            'icon': 'bi-magic',
            'summary': 'Contenido para redes sociales creado y programado con IA, sin que tengas que sentarte a producirlo cada semana.',
            'que_hacemos': 'Generamos publicaciones, copys y piezas visuales para tus redes sociales con IA, y automatizamos su publicación según el calendario que definamos juntos.',
            'como_lo_hacemos': 'Partimos de tu identidad de marca y tono de comunicación, generamos variaciones de contenido y las programamos directamente en tus plataformas, sin depender de que alguien lo suba manualmente cada vez.',
            'beneficios': 'Presencia constante en redes sin contratar un equipo de contenido completo, y más tiempo para enfocarte en atender lo que ese contenido genera: mensajes y ventas.',
        },
        {
            'title': 'IA Generativa (ComfyUI)',
            'icon': 'bi-palette',
            'summary': 'Imágenes y piezas visuales generadas con IA, adaptadas a tu marca, sin depender de un banco de imágenes genérico.',
            'que_hacemos': 'Usamos ComfyUI para generar imágenes y piezas gráficas personalizadas, desde material publicitario hasta variaciones de producto, entrenadas para respetar tu identidad visual.',
            'como_lo_hacemos': 'Construimos flujos de generación específicos para tu marca, controlando estilo, composición y consistencia entre piezas, en vez de depender de resultados genéricos de una IA pública.',
            'beneficios': 'Contenido visual a la medida, más rápido y a menor costo que una producción tradicional, sin perder consistencia de marca.',
        },
    ]
    return render(request, 'ia-solutions.html', {'ia_services': ia_services})

def handling_500(request):
    return render(request, 'error-500.html')

def error_500(request):
    return render(request, 'error-500.html', status=500)
#Función solo para ver el error 404 -LGS
def error404_view(request):
    return render(request, "error-404.html", status=404)

#Función nueva para función correcta de error 404 -LGS
def handling_404(request, exception):
    return render(request, "error-404.html", status=404)