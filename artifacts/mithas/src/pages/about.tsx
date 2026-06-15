import { useGetSettings } from "@workspace/api-client-react";

export default function AboutPage() {
  const { data: settings } = useGetSettings();

  return (
    <div className="pt-24 pb-20 bg-[#fdf8f0] min-h-screen">
      <div className="bg-[#1a110e] text-white py-16 mb-12">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-[#E8B923] mb-4">Our Story</h1>
          <p className="text-gray-300 max-w-2xl mx-auto">Decades of bringing sweetness to your celebrations.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 max-w-4xl">
        <div className="bg-white p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100">
          <h2 className="text-3xl font-serif font-bold text-[#A60F1B] mb-6">The Legacy of {settings?.shopName || "Mithas"}</h2>
          <div className="prose prose-lg max-w-none text-gray-700">
            {settings?.aboutText ? (
              <div className="whitespace-pre-line">{settings.aboutText}</div>
            ) : (
              <>
                <p>
                  For over five decades, we have been a part of your celebrations, your festivals, and your daily moments of joy. What started as a small humble shop has now grown into a beloved destination for authentic Indian sweets and delicacies.
                </p>
                <p>
                  Our recipes have been passed down through generations, preserving the exact taste and aroma that our patrons fell in love with years ago. We believe that true magic lies in the ingredients – pure desi ghee, the finest nuts, rich saffron, and milk sourced from trusted local dairies.
                </p>
                <p>
                  But beyond the ingredients, it is the love and devotion of our karigars (artisans) that makes every piece of mithai special. They work tirelessly from the early hours of dawn to ensure that when you open a box of our sweets, it feels like a warm embrace.
                </p>
                <p>
                  Thank you for allowing us to be a part of your family's sweetest memories.
                </p>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
          <div className="bg-white p-6 rounded-xl shadow-sm text-center border-t-4 border-[#A60F1B]">
            <h3 className="font-serif text-xl font-bold text-[#1a110e] mb-2">Pure Ingredients</h3>
            <p className="text-gray-600 text-sm">We never compromise on quality. Only the finest ingredients make it to our kitchen.</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm text-center border-t-4 border-[#E8B923]">
            <h3 className="font-serif text-xl font-bold text-[#1a110e] mb-2">Heritage Recipes</h3>
            <p className="text-gray-600 text-sm">Time-tested recipes that have delighted generations of sweet lovers.</p>
          </div>
          <div className="bg-white p-6 rounded-xl shadow-sm text-center border-t-4 border-[#A60F1B]">
            <h3 className="font-serif text-xl font-bold text-[#1a110e] mb-2">Made with Love</h3>
            <p className="text-gray-600 text-sm">Every piece is handcrafted by artisans who treat their work as a devotion.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
