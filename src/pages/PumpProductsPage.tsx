import { useState } from "react";
import { pumpCategories } from "@/lib/pump-data";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Sun, Zap, Droplets, Eye, ChevronRight, ArrowLeft } from "lucide-react";

export default function PumpProductsPage() {
  const navigate = useNavigate();
  const [selectedCategoryId, setSelectedCategoryId] = useState<string | null>(null);

  const selectedCategory = pumpCategories.find((c) => c.id === selectedCategoryId);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <button onClick={() => setSelectedCategoryId(null)} className="hover:text-foreground transition-colors">
          Solar Pumps
        </button>
        {selectedCategory && (
          <>
            <ChevronRight className="h-3 w-3" />
            <span className="text-foreground font-medium">{selectedCategory.name}</span>
          </>
        )}
      </div>

      {/* Category Selection */}
      {!selectedCategory ? (
        <>
          <div>
            <h1 className="text-2xl font-bold font-heading">Solar Pump Categories</h1>
            <p className="text-sm text-muted-foreground">Select a pump category to view available models</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {pumpCategories.map((category) => (
              <Card
                key={category.id}
                className="overflow-hidden hover:shadow-lg transition-all cursor-pointer group border-2 hover:border-primary/30"
                onClick={() => setSelectedCategoryId(category.id)}
              >
                <div className="h-48 bg-gradient-to-br from-primary/15 to-accent/15 flex items-center justify-center relative">
                  <div className="text-center space-y-3">
                    <Sun className="h-16 w-16 text-primary mx-auto group-hover:scale-110 transition-transform" />
                    <Badge className="bg-primary text-primary-foreground text-sm px-4 py-1">
                      {category.models.length} Models
                    </Badge>
                  </div>
                </div>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg font-heading">{category.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{category.description}</p>
                  <Button variant="ghost" className="mt-3 w-full text-primary group-hover:bg-primary/5">
                    View Models <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      ) : (
        <>
          {/* Sub-category (Models) List */}
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setSelectedCategoryId(null)}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold font-heading">{selectedCategory.name}</h1>
              <p className="text-sm text-muted-foreground">
                {selectedCategory.models.length} pump models available
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {selectedCategory.models.map((pump) => (
              <Card
                key={pump.id}
                className="overflow-hidden hover:shadow-lg transition-all group border hover:border-primary/30"
              >
                <div className="h-44 bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center">
                  <div className="text-center space-y-2">
                    <Droplets className="h-12 w-12 text-primary mx-auto group-hover:scale-110 transition-transform" />
                    <p className="text-xs text-muted-foreground">Pump Image</p>
                  </div>
                </div>
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-sm font-heading leading-tight">{pump.model}</CardTitle>
                    <Badge variant="secondary" className="shrink-0">{pump.power}</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xs text-muted-foreground line-clamp-2">{pump.description}</p>
                  <div className="flex items-center gap-4 text-xs">
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Zap className="h-3 w-3" /> {pump.voltage}
                    </span>
                    <span className="flex items-center gap-1 text-muted-foreground">
                      <Droplets className="h-3 w-3" /> Max {pump.performanceData[0]?.head}m
                    </span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {pump.equipment.length} equipment items
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => navigate(`/pumps/${pump.id}`)}
                  >
                    <Eye className="h-4 w-4 mr-1" /> View Details & Equipment
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
