'use client';

import type { ImageAnalysis } from '@/types/analysis';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';

interface AnalysisDisplayProps {
  analysis: ImageAnalysis;
  isLoading?: boolean;
}

function SkeletonCards() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {Array.from({ length: 5 }).map((_, i) => (
        <Card key={i} className={i === 0 ? 'md:col-span-2' : ''}>
          <CardHeader>
            <Skeleton className="h-5 w-32" />
          </CardHeader>
          <CardContent className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-4 w-1/2" />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export function AnalysisDisplay({ analysis, isLoading }: AnalysisDisplayProps) {
  if (isLoading) {
    return <SkeletonCards />;
  }

  const { overview, composition, brandElements, contentElements, motionPotential } =
    analysis;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Overview Card - full width */}
      <Card className="md:col-span-2">
        <CardHeader>
          <CardTitle>Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-muted-foreground">
            {overview}
          </p>
        </CardContent>
      </Card>

      {/* Composition Card */}
      <Card>
        <CardHeader>
          <CardTitle>Composition</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Layout
            </p>
            <p className="mt-1 text-sm">{composition.layout}</p>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Focal Points
            </p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {composition.focalPoints.map((point) => (
                <Badge key={point} variant="secondary">
                  {point}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Color Palette
            </p>
            <div className="mt-2 flex gap-2">
              {composition.colorPalette.map((color) => (
                <div key={color} className="flex flex-col items-center gap-1">
                  <div
                    className="h-6 w-6 rounded-full border border-border"
                    style={{ backgroundColor: color }}
                    title={color}
                  />
                  <span className="text-[10px] text-muted-foreground">
                    {color}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Contrast
            </p>
            <p className="mt-1 text-sm">{composition.contrast}</p>
          </div>
        </CardContent>
      </Card>

      {/* Brand Elements Card */}
      <Card>
        <CardHeader>
          <CardTitle>Brand Elements</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {brandElements.logos.length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Logos
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {brandElements.logos.map((logo) => (
                  <Badge key={logo} variant="outline">
                    {logo}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Typography
            </p>
            <p className="mt-1 text-sm">{brandElements.typography}</p>
          </div>

          {brandElements.colors.length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Colors
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {brandElements.colors.map((color) => (
                  <Badge key={color} variant="secondary">
                    {color}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {brandElements.patterns.length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Patterns
              </p>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {brandElements.patterns.map((pattern) => (
                  <Badge key={pattern} variant="secondary">
                    {pattern}
                  </Badge>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Content Elements Card */}
      <Card>
        <CardHeader>
          <CardTitle>Content Elements</CardTitle>
          <CardDescription>
            {contentElements.length} element{contentElements.length !== 1 ? 's' : ''} detected
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {contentElements.map((element, i) => (
              <div
                key={i}
                className="rounded-md border border-border/50 p-3 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <Badge variant="default" className="text-[10px] capitalize">
                    {element.type}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {element.position}
                  </span>
                </div>
                <p className="text-sm">{element.description}</p>
                <p className="text-xs text-muted-foreground italic">
                  Animation: {element.animationSuggestion}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Motion Potential Card */}
      <Card>
        <CardHeader>
          <CardTitle>Motion Potential</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Overall Score
              </p>
              <span className="text-sm font-semibold">
                {motionPotential.overallScore}/10
              </span>
            </div>
            <Progress value={motionPotential.overallScore * 10} />
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Best Elements
            </p>
            <div className="mt-1 flex flex-wrap gap-1.5">
              {motionPotential.bestElements.map((el) => (
                <Badge key={el} variant="secondary">
                  {el}
                </Badge>
              ))}
            </div>
          </div>

          {motionPotential.challenges.length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Challenges
              </p>
              <ul className="mt-1 space-y-1">
                {motionPotential.challenges.map((challenge) => (
                  <li
                    key={challenge}
                    className="text-sm text-muted-foreground"
                  >
                    - {challenge}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
              Recommended Duration
            </p>
            <Badge variant="outline" className="mt-1">
              {motionPotential.recommendedDuration}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
