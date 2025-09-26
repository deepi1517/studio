"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import { Download, Flower2, LoaderCircle, Sparkles, Wand2 } from "lucide-react";

import { generateFlowerImageFromPrompt } from "@/ai/flows/generate-flower-image-from-prompt";
import { suggestFlowerImagePrompts } from "@/ai/flows/suggest-flower-image-prompts";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { PlaceHolderImages } from "@/lib/placeholder-images";

export function BloomWeaverClient() {
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState("photorealistic");
  const [basicPrompt, setBasicPrompt] = useState({
    flowerType: "Peony",
    color: "rich red",
    background: "dark emerald green",
    lighting: "gentle morning sunlight",
  });
  const [advancedPrompt, setAdvancedPrompt] = useState(
    "A surrealist digital painting of a biomechanical orchid. The petals are iridescent chrome and sapphire, and the stem is made of intricate steampunk brass gears. The background is a glowing, ethereal mist in a deep violet and electric blue palette. Ultra-detailed, cinematic lighting, 8K."
  );

  const [suggestedPrompts, setSuggestedPrompts] = useState<string[]>([]);
  const [isSuggesting, startSuggestionTransition] = useTransition();
  const [isSuggestionsOpen, setIsSuggestionsOpen] = useState(false);

  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isGenerating, startGenerationTransition] = useTransition();
  
  const placeholderImage = PlaceHolderImages.find(p => p.id === 'flower-placeholder');

  const handleBasicPromptChange = (field: keyof typeof basicPrompt, value: string) => {
    setBasicPrompt(prev => ({ ...prev, [field]: value }));
  };

  const handleGenerateImage = () => {
    let prompt = "";
    if (activeTab === "photorealistic") {
      const { flowerType, color, background, lighting } = basicPrompt;
      if (!flowerType || !color || !background || !lighting) {
        toast({
          variant: "destructive",
          title: "Incomplete Prompt",
          description: "Please fill in all fields for the photorealistic prompt.",
        });
        return;
      }
      prompt = `A photorealistic, studio-quality photograph of a single, vibrant ${flowerType} in a rich ${color} color. The background is a soft, blurred ${background}, with ${lighting} illuminating the intricate petals.`;
    } else {
      if (!advancedPrompt.trim()) {
        toast({
          variant: "destructive",
          title: "Empty Prompt",
          description: "Please enter a prompt for the surrealist style.",
        });
        return;
      }
      prompt = advancedPrompt;
    }

    startGenerationTransition(async () => {
      try {
        const result = await generateFlowerImageFromPrompt({ prompt });
        if (result.flowerImageDataUri) {
          setGeneratedImage(result.flowerImageDataUri);
          toast({
            title: "Image Generated",
            description: "Your beautiful flower is ready!",
          });
        } else {
          throw new Error("The AI did not return an image.");
        }
      } catch (error) {
        console.error("Image generation failed:", error);
        setGeneratedImage(null);
        toast({
          variant: "destructive",
          title: "Generation Failed",
          description: "Could not generate image. Please try again.",
        });
      }
    });
  };

  const handleSuggestPrompts = () => {
    startSuggestionTransition(async () => {
      try {
        const result = await suggestFlowerImagePrompts();
        if (result.prompts && result.prompts.length > 0) {
          setSuggestedPrompts(result.prompts);
          setIsSuggestionsOpen(true);
        } else {
            throw new Error("No prompts were suggested.");
        }
      } catch (error) {
        console.error("Failed to suggest prompts:", error);
        toast({
          variant: "destructive",
          title: "Suggestion Failed",
          description: "Could not fetch prompt suggestions.",
        });
      }
    });
  };
  
  const handleDownload = () => {
    if (!generatedImage) return;
    const link = document.createElement('a');
    link.href = generatedImage;
    link.download = 'bloom-weaver-flower.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };


  return (
    <div className="container mx-auto min-h-screen p-4 sm:p-6 lg:p-8">
      <header className="text-center mb-8 animate-fade-in-down">
        <h1 className="font-headline text-5xl md:text-6xl font-bold flex items-center justify-center gap-4">
          <Flower2 className="w-12 h-12 text-primary" />
          Bloom Weaver
        </h1>
        <p className="text-muted-foreground mt-2 text-lg">
          Crafting digital bouquets from your imagination.
        </p>
      </header>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="animate-fade-in-right">
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Create Your Flower</CardTitle>
            <CardDescription>Choose a style and describe the flower you envision.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="photorealistic">Photorealistic</TabsTrigger>
                <TabsTrigger value="surrealist">Surrealist</TabsTrigger>
              </TabsList>
              <TabsContent value="photorealistic" className="space-y-4 pt-4">
                 <div className="space-y-2">
                  <Label htmlFor="flowerType">Type of Flower</Label>
                  <Input id="flowerType" placeholder="e.g., Tulip, Rose, Orchid" value={basicPrompt.flowerType} onChange={e => handleBasicPromptChange('flowerType', e.target.value)} />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="color">Color</Label>
                  <Input id="color" placeholder="e.g., deep crimson, soft pink" value={basicPrompt.color} onChange={e => handleBasicPromptChange('color', e.target.value)} />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="background">Background</Label>
                  <Input id="background" placeholder="e.g., misty forest, sun-drenched field" value={basicPrompt.background} onChange={e => handleBasicPromptChange('background', e.target.value)} />
                </div>
                 <div className="space-y-2">
                  <Label htmlFor="lighting">Lighting</Label>
                  <Input id="lighting" placeholder="e.g., soft morning light, dramatic studio lighting" value={basicPrompt.lighting} onChange={e => handleBasicPromptChange('lighting', e.target.value)} />
                </div>
              </TabsContent>
              <TabsContent value="surrealist" className="space-y-4 pt-4">
                <div className="space-y-2">
                  <Label htmlFor="advanced-prompt">Prompt</Label>
                  <Textarea
                    id="advanced-prompt"
                    placeholder="Describe a fantastical or artistic flower..."
                    className="min-h-[158px]"
                    value={advancedPrompt}
                    onChange={e => setAdvancedPrompt(e.target.value)}
                  />
                </div>
                 <Dialog open={isSuggestionsOpen} onOpenChange={setIsSuggestionsOpen}>
                    <Button type="button" variant="ghost" onClick={handleSuggestPrompts} disabled={isSuggesting}>
                        {isSuggesting ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}
                        Suggest a prompt
                    </Button>
                    <DialogContent className="sm:max-w-[425px] md:max-w-[600px]">
                        <DialogHeader>
                        <DialogTitle>Prompt Suggestions</DialogTitle>
                        <DialogDescription>
                            Here are a few creative prompts to get you started. Click one to use it.
                        </DialogDescription>
                        </DialogHeader>
                        <div className="grid gap-4 py-4 max-h-[60vh] overflow-y-auto">
                            {suggestedPrompts.map((p, i) => (
                                <button key={i} onClick={() => { setAdvancedPrompt(p); setIsSuggestionsOpen(false); }} className="text-left p-4 rounded-lg border hover:bg-accent transition-colors">
                                    {p}
                                </button>
                            ))}
                        </div>
                    </DialogContent>
                </Dialog>
              </TabsContent>
            </Tabs>
          </CardContent>
          <CardFooter>
            <Button size="lg" className="w-full" onClick={handleGenerateImage} disabled={isGenerating}>
              {isGenerating ? <LoaderCircle className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
              Generate Image
            </Button>
          </CardFooter>
        </Card>
        
        <Card className="animate-fade-in-left flex flex-col">
            <CardHeader>
                <CardTitle className="font-headline text-3xl">Your Creation</CardTitle>
                <CardDescription>The generated image will appear here.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex items-center justify-center">
                 {isGenerating ? (
                    <div className="w-full aspect-square flex items-center justify-center">
                        <Skeleton className="w-full h-full rounded-lg" />
                    </div>
                ) : (
                    <div className="w-full aspect-square relative rounded-lg overflow-hidden border">
                        <Image
                            src={generatedImage || placeholderImage?.imageUrl || "https://picsum.photos/seed/bloom/1024/1024"}
                            alt={generatedImage ? "Generated flower image" : placeholderImage?.description || "Placeholder image"}
                            fill
                            className="object-cover transition-all duration-500 hover:scale-105"
                            sizes="(max-width: 768px) 100vw, 50vw"
                            data-ai-hint={placeholderImage?.imageHint}
                        />
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Button size="lg" className="w-full" onClick={handleDownload} disabled={!generatedImage || isGenerating}>
                    <Download className="mr-2 h-4 w-4" />
                    Download Image
                </Button>
            </CardFooter>
        </Card>
      </div>
    </div>
  );
}
