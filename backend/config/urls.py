"""
KrishiVikas API URL Configuration
"""

from django.contrib import admin
from django.http import JsonResponse
from django.urls import path, include, re_path
from django.conf import settings
from django.conf.urls.static import static
from django.views.static import serve


def health_check(_request):
    return JsonResponse({"status": "ok", "service": "KrishiVikas API"})


urlpatterns = [
    path('', health_check, name='root-health-check'),
    path('api/health/', health_check, name='api-health-check'),
    path('admin/', admin.site.urls),

    # Feature API Endpoints
    path('api/auth/', include('accounts.urls')),
    path('api/crops/', include('crops.urls')),
    path('api/weather/', include('advisory.urls')),
    path('api/disease-detection/', include('disease_detection.urls')),
    path('api/fertilizers/', include('fertilizers.urls')),
    path('api/market/', include('market.urls')),
    path('api/schemes/', include('schemes.urls')),
    path('api/calculator/', include('calculator.urls')),
    path('api/recommendations/', include('recommendations.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
else:
    urlpatterns += [
        re_path(r'^media/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),
    ]
