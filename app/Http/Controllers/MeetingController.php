<?php

namespace App\Http\Controllers;

use App\Models\Meeting;
use App\Models\TeachingAssignment;
use Illuminate\Http\Request;
use Inertia\Inertia;

class MeetingController extends Controller
{
    public function index(Request $request)
    {
        $teacher = $request->user()->teacher;

        $teachingAssignmentId = $request->query('teaching_assignment_id');

        $meetings = Meeting::with(['teachingAssignment.subject', 'teachingAssignment.schoolClass', 'learningMaterials'])
            ->when($teacher, fn ($q) => $q->whereHas('teachingAssignment', fn ($ta) => $ta->where('teacher_id', $teacher->id)))
            ->when($teachingAssignmentId, fn ($q) => $q->where('teaching_assignment_id', $teachingAssignmentId))
            ->orderBy('meeting_number')
            ->get();

        $teachingAssignments = TeachingAssignment::with(['subject', 'schoolClass'])
            ->when($teacher, fn ($q) => $q->where('teacher_id', $teacher->id))
            ->get();

        return Inertia::render('guru/PertemuanPage', [
            'dbMeetings' => $meetings,
            'teachingAssignments' => $teachingAssignments,
            'selectedTeachingAssignmentId' => $teachingAssignmentId,
        ]);
    }

    public function store(Request $request)
    {
        $teacher = $request->user()->teacher;

        $validated = $request->validate([
            'teaching_assignment_id' => 'required|exists:teaching_assignments,id',
            'meeting_number' => 'required|integer|min:1',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'teacher_notes' => 'nullable|string',
            'meeting_date' => 'required|date',
            'status' => 'required|in:planned,ongoing,completed,cancelled',
        ]);

        if ($teacher) {
            // Verify the teaching assignment belongs to this teacher
            $assignment = TeachingAssignment::find($validated['teaching_assignment_id']);
            if ($assignment && $assignment->teacher_id !== $teacher->id) {
                return redirect()->back()->withErrors(['teaching_assignment_id' => 'Penugasan mengajar tidak valid.']);
            }
        }

        $validated['topic'] = $validated['title'];

        Meeting::create($validated);

        return redirect()->back()->with('success', 'Pertemuan berhasil disimpan.');
    }

    public function update(Request $request, Meeting $meeting)
    {
        $validated = $request->validate([
            'teaching_assignment_id' => 'required|exists:teaching_assignments,id',
            'meeting_number' => 'required|integer|min:1',
            'title' => 'required|string|max:255',
            'description' => 'nullable|string',
            'teacher_notes' => 'nullable|string',
            'meeting_date' => 'required|date',
            'status' => 'required|in:planned,ongoing,completed,cancelled',
        ]);

        $teacher = $request->user()->teacher;
        if ($teacher) {
            $assignment = TeachingAssignment::find($validated['teaching_assignment_id']);
            if ($assignment && $assignment->teacher_id !== $teacher->id) {
                return redirect()->back()->withErrors(['teaching_assignment_id' => 'Penugasan mengajar tidak valid.']);
            }
        }

        $meeting->update([...$validated, 'topic' => $validated['title']]);

        return redirect()->back()->with('success', 'Pertemuan berhasil diperbarui.');
    }

    public function destroy(Meeting $meeting)
    {
        $meeting->delete();

        return redirect()->back()->with('success', 'Pertemuan berhasil dihapus.');
    }
}
