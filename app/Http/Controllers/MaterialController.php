<?php

namespace App\Http\Controllers;

use App\Models\Material;
use App\Models\SchoolClass;
use App\Models\Subject;
use App\Models\TeachingAssignment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class MaterialController extends Controller
{
    public function index(Request $request)
    {
        $teacher = $request->user()->teacher;

        $teachingAssignmentId = $request->query('teaching_assignment_id');

        $query = Material::with(['subject', 'schoolClass', 'meeting', 'creator'])
            ->when($teacher, fn ($q) => $q->where('created_by', $teacher->user_id))
            ->when($teachingAssignmentId, fn ($q) => $q->where('teaching_assignment_id', $teachingAssignmentId))
            ->latest()
            ->get();

        // Get teaching assignments for filter dropdown
        $teachingAssignments = TeachingAssignment::with(['subject', 'schoolClass'])
            ->when($teacher, fn ($q) => $q->where('teacher_id', $teacher->id))
            ->get();

        return Inertia::render('guru/MateriPage', [
            'dbMaterials' => $query,
            'teachingAssignments' => $teachingAssignments,
            'selectedTeachingAssignmentId' => $teachingAssignmentId,
            'classes' => SchoolClass::orderBy('name')->get(),
            'subjects' => Subject::orderBy('name')->get(),
        ]);
    }

    public function studentIndex(Request $request)
    {
        $student = $request->user()->student;
        $class = $student?->currentClass();

        if (!$student || !$class) {
            return Inertia::render('siswa/MateriPage', [
                'dbMaterials' => [],
            ]);
        }

        $materials = Material::with(['subject', 'creator'])
            ->where('status', 'Terbit')
            ->where(function ($query) use ($class) {
                $query->whereNull('school_class_id')
                    ->orWhere('school_class_id', $class->id);
            })
            ->latest()
            ->get();

        return Inertia::render('siswa/MateriPage', [
            'dbMaterials' => $materials,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate($this->rules());

        $teacher = $request->user()->teacher;
        $validated['created_by'] = $teacher?->user_id;
        $validated['teacher_id'] = $teacher?->id;

        if ($request->hasFile('file')) {
            $file = $request->file('file');
            $validated['file_path'] = $file->store('learning-materials', 'public');
            $validated['file_type'] = $file->getMimeType();
            $validated['file_size'] = $file->getSize();
        }

        Material::create($validated);

        return redirect()->back()->with('success', 'Materi berhasil ditambahkan.');
    }

    public function update(Request $request, Material $material)
    {
        $validated = $request->validate($this->rules());

        if ($request->hasFile('file')) {
            // Delete old file
            if ($material->file_path && Storage::disk('public')->exists($material->file_path)) {
                Storage::disk('public')->delete($material->file_path);
            }

            $file = $request->file('file');
            $validated['file_path'] = $file->store('learning-materials', 'public');
            $validated['file_type'] = $file->getMimeType();
            $validated['file_size'] = $file->getSize();
        }

        $material->update($validated);

        return redirect()->back()->with('success', 'Materi berhasil diperbarui.');
    }

    public function destroy(Material $material)
    {
        if ($material->file_path && Storage::disk('public')->exists($material->file_path)) {
            Storage::disk('public')->delete($material->file_path);
        }

        $material->delete();

        return redirect()->back()->with('success', 'Materi berhasil dihapus.');
    }

    /**
     * @return array<string, mixed>
     */
    private function rules(): array
    {
        return [
            'teaching_assignment_id' => 'required|exists:teaching_assignments,id',
            'meeting_id' => 'nullable|exists:meetings,id',
            'subject_id' => 'required|exists:subjects,id',
            'school_class_id' => 'nullable|exists:school_classes,id',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'content' => 'nullable|string',
            'link' => 'nullable|url|max:2048',
            'type' => 'required|in:Modul,Dokumen,Video,Tautan',
            'semester' => 'required|in:Ganjil,Genap',
            'status' => 'required|in:Draft,Terbit',
            'file' => 'nullable|file|max:20480', // 20MB max
        ];
    }
}
