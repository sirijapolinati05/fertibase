import { resolveMediaUrl } from '../lib/mediaUrl';
import { API_BASE_URL } from '../lib/apiConfig';

/**
 * Transform backend testimonial → UI-friendly format
 */
const transformTestimonial = (t) => ({
  id: t.id,
  title: t.title,
  name: t.name,
  videoUrl: t.video_url,
  image: resolveMediaUrl(t.image_src || t.image_url),
  area: t.area,
  story: t.description || t.season,        // Farmer story / description
  platform: t.platform || 'youtube',
  createdAt: t.created_at,
});

const testimonialService = {
  async getTestimonials() {
    try {
      const response = await fetch(`${API_BASE_URL}/testimonials`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      return data.map(transformTestimonial);
    } catch (error) {
      console.error('API testimonials error:', error);
      throw error;
    }
  },
};

export default testimonialService;
