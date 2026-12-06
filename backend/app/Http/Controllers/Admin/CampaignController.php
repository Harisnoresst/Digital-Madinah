<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Campaign;
use App\Models\Donation;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CampaignController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json(Campaign::query()->orderByDesc('created_at')->orderByDesc('id')->get());
    }

    public function store(Request $request): JsonResponse
 {
     $data = $request->validate([
         'title' => ['required', 'string', 'max:255'],
         'category' => ['required', Rule::in(Donation::FUND_TYPES)],
         'description' => ['nullable', 'string', 'max:5000'],
         'target_amount' => ['required', 'numeric', 'min:100000', 'max:100000000000'],
         'deadline' => ['nullable', 'date'],
         'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
         'image_url' => ['nullable', 'string', 'max:255'],
     ]);

     $imageUrl = $data['image_url'] ?? '';
        if ($request->hasFile('image')) {
            $path = $request->file('image')->store('campaigns', 'public');
            $imageUrl = '/storage/'.$path;
        }

     $base = Str::slug($data['title']) ?: 'program';
     $slug = $base;
     $i = 2;
     while (Campaign::query()->where('slug', $slug)->exists()) {
         $slug = $base.'-'.$i++;
     }

     $campaign = Campaign::create([
         'slug' => $slug,
         'title' => $data['title'],
         'category' => $data['category'],
         'description' => $data['description'] ?? 'Program '.$data['category'].' Digital Madinah.',
         'image_url' => $imageUrl,
         'target_amount' => $data['target_amount'],
         'deadline' => $data['deadline'] ?? null,
         'is_active' => true,
     ]);

     AuditLog::record($request->user(), 'Keuangan', "Membuat program \"{$campaign->title}\"");

     return response()->json($campaign, 201);
 }
    public function update(Request $request, Campaign $campaign): JsonResponse
    {
        $data = $request->validate([
            'title' => ['sometimes', 'string', 'max:255'],
            'category' => ['sometimes', Rule::in(Donation::FUND_TYPES)],
            'description' => ['sometimes', 'nullable', 'string', 'max:5000'],
            'target_amount' => ['sometimes', 'numeric', 'min:100000', 'max:100000000000'],
            'deadline' => ['sometimes', 'nullable', 'date'],
            'is_active' => ['sometimes', 'boolean'],
        ]);

        $campaign->update($data);

        if (array_key_exists('is_active', $data)) {
            AuditLog::record($request->user(), 'Keuangan', ($data['is_active'] ? 'Mengaktifkan' : 'Menutup')." program \"{$campaign->title}\"");
        }

        return response()->json($campaign->fresh());
    }
}
