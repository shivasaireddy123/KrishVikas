from rest_framework import generics, permissions, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django.db.models import Q

from .models import CropDisease, DiseaseScan
from .serializers import CropDiseaseSerializer, DiseaseScanSerializer
from .diagnostic_engine import diagnose_crop_image, ensure_disease_catalog_seeded
from .trainer import load_or_train_model, train_disease_model
from accounts.permissions import IsOfficerOrAdmin


class DiseaseModelStatusView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        ensure_disease_catalog_seeded()
        model = load_or_train_model()
        return Response({
            "model_version": model.get("model_version"),
            "total_training_samples": model.get("total_training_samples"),
            "total_validation_samples": model.get("total_validation_samples"),
            "validation_accuracy": model.get("validation_accuracy"),
            "disease_classes_count": model.get("disease_classes_count"),
            "feature_count": len(model.get("feature_names", [])),
        }, status=status.HTTP_200_OK)

    def post(self, request):
        ensure_disease_catalog_seeded()
        model = train_disease_model()
        return Response({
            "message": "Disease classification dataset trained successfully.",
            "model_version": model.get("model_version"),
            "total_training_samples": model.get("total_training_samples"),
            "total_validation_samples": model.get("total_validation_samples"),
            "validation_accuracy": model.get("validation_accuracy"),
            "disease_classes_count": model.get("disease_classes_count"),
        }, status=status.HTTP_200_OK)

class DiseaseScanUploadView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        image_file = request.FILES.get('image') or request.FILES.get('uploaded_image')
        if not image_file:
            return Response(
                {"error": "Please provide an image of the affected crop leaf/plant."},
                status=status.HTTP_400_BAD_REQUEST
            )

        crop_name = request.data.get('crop_name', 'General')
        farmer_notes = request.data.get('notes', '')

        try:
            diagnosis_result = diagnose_crop_image(
                image_file=image_file,
                crop_hint=crop_name,
                notes=farmer_notes
            )
        except ValueError as err:
            return Response({"error": str(err)}, status=status.HTTP_400_BAD_REQUEST)

        # Save scan record
        user = request.user if request.user.is_authenticated else None
        scan = DiseaseScan.objects.create(
            farmer=user,
            uploaded_image=image_file,
            crop_name=diagnosis_result["crop_detected"],
            detected_disease=diagnosis_result["matched_disease"],
            confidence_score=diagnosis_result["confidence_score"],
            farmer_notes=farmer_notes
        )

        return Response({
            "message": "Crop disease analysis completed successfully.",
            "scan_id": scan.id,
            "crop_detected": diagnosis_result["crop_detected"],
            "confidence_score": diagnosis_result["confidence_score"],
            "analysis_notes": diagnosis_result["analysis_notes"],
            "visual_metrics": diagnosis_result.get("visual_metrics"),
            "differential_diagnoses": diagnosis_result.get("differential_diagnoses"),
            "model_info": diagnosis_result.get("model_info"),
            "diagnosis": CropDiseaseSerializer(diagnosis_result["matched_disease"]).data if diagnosis_result["matched_disease"] else None,
            "scan_record": DiseaseScanSerializer(scan).data
        }, status=status.HTTP_201_CREATED)


class ScanHistoryView(generics.ListAPIView):
    serializer_class = DiseaseScanSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return DiseaseScan.objects.filter(farmer=self.request.user).order_by('-scanned_at')


class CropDiseaseCatalogView(generics.ListCreateAPIView):
    queryset = CropDisease.objects.all().order_by('crop_name', 'name')
    serializer_class = CropDiseaseSerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsOfficerOrAdmin()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        queryset = super().get_queryset()
        crop = self.request.query_params.get('crop', '').strip()
        pathogen = self.request.query_params.get('pathogen', '').strip()
        search = self.request.query_params.get('search', '').strip()

        if crop:
            queryset = queryset.filter(crop_name__icontains=crop)
        if pathogen:
            queryset = queryset.filter(pathogen_type=pathogen)
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(visual_symptoms__icontains=search) |
                Q(organic_treatment__icontains=search) |
                Q(chemical_treatment__icontains=search)
            )

        return queryset


class CropDiseaseDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = CropDisease.objects.all()
    serializer_class = CropDiseaseSerializer

    def get_permissions(self):
        if self.request.method in ['PUT', 'PATCH', 'DELETE']:
            return [IsOfficerOrAdmin()]
        return [permissions.AllowAny()]
